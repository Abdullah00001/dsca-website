/**
 * @fileoverview Admin list + bulk upload API for gallery images (max 10 per request).
 */

import { NextResponse } from "next/server";
import { adminConfigured, readSession } from "@/libs/admin-session";
import {
  createGalleryImage,
  getGalleryCategoryById,
  listGalleryImages,
} from "@/libs/db/gallery";
import {
  isMediaBucketConfigured,
  uploadGalleryImage,
} from "@/libs/storage/s3-media";

export const dynamic = "force-dynamic";

const MAX_BULK_UPLOAD = 10;

async function authorize(): Promise<NextResponse | null> {
  if (!adminConfigured()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!(await readSession())) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }
  return null;
}

export async function GET(request: Request) {
  const denied = await authorize();
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const categoryRaw = searchParams.get("categoryId");
  let categoryId: number | undefined;
  if (categoryRaw) {
    const parsed = Number(categoryRaw);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      return NextResponse.json({ error: "Invalid categoryId" }, { status: 400 });
    }
    categoryId = parsed;
  }

  const items = await listGalleryImages(categoryId);
  return NextResponse.json(
    { items },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const denied = await authorize();
  if (denied) return denied;

  if (!isMediaBucketConfigured()) {
    return NextResponse.json(
      { error: "Object storage is not configured." },
      { status: 503 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form payload" }, { status: 400 });
  }

  const categoryRaw = formData.get("categoryId");
  const categoryId = Number(
    typeof categoryRaw === "string" ? categoryRaw : "",
  );
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return NextResponse.json(
      { error: "categoryId is required." },
      { status: 400 },
    );
  }

  const category = await getGalleryCategoryById(categoryId);
  if (!category) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  const files: File[] = [];
  for (const [key, value] of formData.entries()) {
    if (key !== "file" && key !== "files") continue;
    if (typeof value === "string" || value.size <= 0) continue;
    files.push(value);
  }

  if (files.length === 0) {
    return NextResponse.json(
      { error: "At least one image file is required." },
      { status: 400 },
    );
  }

  if (files.length > MAX_BULK_UPLOAD) {
    return NextResponse.json(
      { error: `Upload at most ${MAX_BULK_UPLOAD} images at a time.` },
      { status: 400 },
    );
  }

  const created = [];
  const errors: string[] = [];

  for (const file of files) {
    try {
      const uploaded = await uploadGalleryImage(category.slug, file);
      const image = await createGalleryImage({
        categoryId,
        src: uploaded.url,
        // Caption stays empty until an editor opts in; alt falls back to category.
        alt: category.label,
        caption: "",
      });
      created.push(image);
    } catch (error) {
      errors.push(
        error instanceof Error
          ? `${file.name}: ${error.message}`
          : `${file.name}: upload failed`,
      );
    }
  }

  if (created.length === 0) {
    return NextResponse.json(
      {
        error: errors[0] || "Failed to upload images.",
        errors,
      },
      {
        status:
          errors.some((msg) => msg.includes("not found"))
            ? 404
            : 400,
      },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      items: created,
      errors: errors.length > 0 ? errors : undefined,
    },
    { status: 201 },
  );
}
