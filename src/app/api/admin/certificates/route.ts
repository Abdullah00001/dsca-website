/**
 * @fileoverview Admin CRUD API for listing and creating certificates (with PDF bucket upload).
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { adminConfigured, readSession } from "@/libs/admin-session";
import {
  DuplicateRollError,
  createCertificate,
  listCertificates,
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
});

async function authorize(): Promise<NextResponse | null> {
  if (!adminConfigured()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!(await readSession())) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }
  return null;
}

/**
 * Paginated list + search of migrated & admin-added certificates.
 */
export async function GET(request: Request) {
  const denied = await authorize();
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const page = Number(searchParams.get("page") ?? "1") || 1;
  const limit = Number(searchParams.get("limit") ?? "25") || 25;

  const data = await listCertificates({ query, page, limit });
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}

/**
 * Adds a new student certificate record to SQLite and optionally uploads its PDF to the bucket.
 * Supports both `multipart/form-data` (with optional `file`) and `application/json`.
 */
export async function POST(request: Request) {
  const denied = await authorize();
  if (denied) return denied;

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

  try {
    const certificate = await createCertificate({
      ...parsed.data,
      certificatePdf: uploadedUrl || parsed.data.certificatePdf,
    });
    return NextResponse.json({ ok: true, certificate }, { status: 201 });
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
