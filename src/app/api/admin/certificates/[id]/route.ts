/**
 * @fileoverview Admin update & delete API for one certificate row, syncing PDFs in the S3/Spaces bucket.
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { adminConfigured, readSession } from "@/libs/admin-session";
import {
  DuplicateRollError,
  deleteCertificate,
  getCertificateById,
  updateCertificate,
} from "@/libs/db/certificates";
import {
  deleteCertificatePdfByUrl,
  uploadCertificatePdf,
} from "@/libs/storage/s3-certificates";

export const dynamic = "force-dynamic";

const certificateSchema = z.object({
  roll: z.string().trim().min(1, "Roll / certificate ID is required").max(64),
  studentName: z.string().trim().min(1, "Student name is required").max(160),
  courseName: z.string().trim().min(1, "Course name is required").max(160),
  issueDate: z.string().trim().max(32).optional().default(""),
  certificatePdf: z
    .string()
    .trim()
    .max(500)
    .refine(
      (val) => !val || /^https?:\/\//i.test(val) || val.startsWith("/"),
      { message: "PDF link must start with http://, https://, or /" },
    )
    .optional()
    .default(""),
  removePdf: z.boolean().optional().default(false),
});

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function authorize(): Promise<NextResponse | null> {
  if (!adminConfigured()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!(await readSession())) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }
  return null;
}

export async function PUT(request: Request, context: RouteContext) {
  const denied = await authorize();
  if (denied) return denied;

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const existing = await getCertificateById(numericId);
  if (!existing) {
    return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  let rawFields: Record<string, unknown>;
  let uploadFile: File | null = null;

  if (contentType.includes("multipart/form-data")) {
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json({ error: "Invalid form payload" }, { status: 400 });
    }
    rawFields = {
      roll: String(formData.get("roll") ?? ""),
      studentName: String(formData.get("studentName") ?? ""),
      courseName: String(formData.get("courseName") ?? ""),
      issueDate: String(formData.get("issueDate") ?? ""),
      certificatePdf: String(formData.get("certificatePdf") ?? ""),
      removePdf: formData.get("removePdf") === "true",
    };
    const fileEntry = formData.get("file");
    if (fileEntry && typeof fileEntry !== "string" && fileEntry.size > 0) {
      uploadFile = fileEntry;
    }
  } else {
    let json: unknown;
    try {
      json = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    rawFields = (json && typeof json === "object" ? json : {}) as Record<
      string,
      unknown
    >;
  }

  const parsed = certificateSchema.safeParse(rawFields);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid certificate fields.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  let uploadedUrl = "";
  if (uploadFile) {
    try {
      const uploaded = await uploadCertificatePdf(parsed.data.roll, uploadFile);
      uploadedUrl = uploaded.url;
    } catch (error) {
      return NextResponse.json(
        {
          error:
            error instanceof Error ? error.message : "Failed to upload PDF.",
        },
        { status: 400 },
      );
    }
  }

  const nextPdfUrl = uploadedUrl
    ? uploadedUrl
    : parsed.data.removePdf
      ? ""
      : parsed.data.certificatePdf;

  try {
    const certificate = await updateCertificate(numericId, {
      roll: parsed.data.roll,
      studentName: parsed.data.studentName,
      courseName: parsed.data.courseName,
      issueDate: parsed.data.issueDate,
      certificatePdf: nextPdfUrl,
    });
    if (!certificate) {
      if (uploadedUrl) {
        await deleteCertificatePdfByUrl(uploadedUrl).catch(() => false);
      }
      return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
    }

    // Delete old bucket PDF when replaced or cleared.
    if (existing.certificatePdf && existing.certificatePdf !== nextPdfUrl) {
      await deleteCertificatePdfByUrl(existing.certificatePdf).catch(() => false);
    }

    return NextResponse.json({ ok: true, certificate });
  } catch (error) {
    if (uploadedUrl) {
      await deleteCertificatePdfByUrl(uploadedUrl).catch(() => false);
    }
    if (error instanceof DuplicateRollError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const denied = await authorize();
  if (denied) return denied;

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const existing = await getCertificateById(numericId);
  if (!existing) {
    return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const pdfOnly = searchParams.get("pdfOnly") === "1";

  if (pdfOnly) {
    if (existing.certificatePdf) {
      await deleteCertificatePdfByUrl(existing.certificatePdf).catch(() => false);
    }
    const updated = await updateCertificate(numericId, {
      roll: existing.roll,
      studentName: existing.studentName,
      courseName: existing.courseName,
      issueDate: existing.issueDate,
      certificatePdf: "",
    });
    return NextResponse.json({ ok: true, certificate: updated });
  }

  const deleted = await deleteCertificate(numericId);
  if (!deleted) {
    return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
  }

  if (existing.certificatePdf) {
    await deleteCertificatePdfByUrl(existing.certificatePdf).catch(() => false);
  }

  return NextResponse.json({ ok: true });
}
