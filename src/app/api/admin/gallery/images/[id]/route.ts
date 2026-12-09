/**
 * @fileoverview Admin patch + delete API for one gallery image.
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { adminConfigured, readSession } from "@/libs/admin-session";
import {
  deleteGalleryImage,
  updateGalleryImage,
} from "@/libs/db/gallery";
import { deleteOwnedMediaByUrl } from "@/libs/storage/s3-media";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  alt: z.string().trim().max(200).optional(),
  caption: z.string().trim().max(200).optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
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

export async function PATCH(request: Request, context: RouteContext) {
  const denied = await authorize();
  if (denied) return denied;

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid image fields." },
      { status: 400 },
    );
  }

  const image = await updateGalleryImage(numericId, parsed.data);
  if (!image) {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, image });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const denied = await authorize();
  if (denied) return denied;

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const deleted = await deleteGalleryImage(numericId);
  if (!deleted) {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }

  if (deleted.src) {
    try {
      await deleteOwnedMediaByUrl(deleted.src);
    } catch {
      // DB row is gone; Spaces cleanup is best-effort.
    }
  }

  return NextResponse.json({ ok: true });
}
