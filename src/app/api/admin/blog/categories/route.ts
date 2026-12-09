/**
 * @fileoverview Admin list + create API for blog categories.
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { adminConfigured, readSession } from "@/libs/admin-session";
import {
  DuplicateBlogSlugError,
  createBlogCategory,
  listBlogCategories,
} from "@/libs/db/blog";
import { slugifyBlogValue } from "@/features/blog/lib/blog-body";
import {
  isValidBadgeHex,
  normalizeBadgeHex,
} from "@/features/blog/lib/badge-colors";

export const dynamic = "force-dynamic";

const categorySchema = z.object({
  slug: z.string().trim().min(1).max(80).optional(),
  label: z.string().trim().min(1, "Label is required").max(120),
  description: z.string().trim().max(400).optional().default(""),
  badgeTone: z
    .string()
    .trim()
    .min(1)
    .max(32)
    .optional()
    .default("#f2b84a")
    .transform((value) => normalizeBadgeHex(value))
    .refine((value) => isValidBadgeHex(value), "Badge color must be #rrggbb"),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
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

export async function GET() {
  const denied = await authorize();
  if (denied) return denied;

  const items = await listBlogCategories();
  return NextResponse.json(
    { items },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const denied = await authorize();
  if (denied) return denied;

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = categorySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid category fields." },
      { status: 400 },
    );
  }

  const slug =
    slugifyBlogValue(parsed.data.slug || parsed.data.label) ||
    slugifyBlogValue(parsed.data.label);

  if (!slug) {
    return NextResponse.json({ error: "Slug is required." }, { status: 400 });
  }

  try {
    const category = await createBlogCategory({
      slug,
      label: parsed.data.label,
      description: parsed.data.description,
      badgeTone: parsed.data.badgeTone,
      sortOrder: parsed.data.sortOrder,
    });
    return NextResponse.json({ ok: true, category }, { status: 201 });
  } catch (error) {
    if (error instanceof DuplicateBlogSlugError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }
}
