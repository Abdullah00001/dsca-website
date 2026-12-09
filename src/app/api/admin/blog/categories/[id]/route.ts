/**
 * @fileoverview Admin update + delete API for one blog category.
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { slugifyBlogValue } from "@/features/blog/lib/blog-body";
import {
  isValidBadgeHex,
  normalizeBadgeHex,
} from "@/features/blog/lib/badge-colors";
import { adminConfigured, readSession } from "@/libs/admin-session";
import {
  BlogCategoryInUseError,
  DuplicateBlogSlugError,
  deleteBlogCategory,
  updateBlogCategory,
} from "@/libs/db/blog";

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
    const category = await updateBlogCategory(numericId, {
      slug,
      label: parsed.data.label,
      description: parsed.data.description,
      badgeTone: parsed.data.badgeTone,
      sortOrder: parsed.data.sortOrder,
    });
    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, category });
  } catch (error) {
    if (error instanceof DuplicateBlogSlugError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const denied = await authorize();
  if (denied) return denied;

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  try {
    const deleted = await deleteBlogCategory(numericId);
    if (!deleted) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof BlogCategoryInUseError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }
}
