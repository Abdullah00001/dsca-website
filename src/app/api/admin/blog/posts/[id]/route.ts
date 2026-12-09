/**
 * @fileoverview Admin update + delete API for one blog post.
 */

import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isKnownTrainerId } from "@/features/blog/lib/blog-author";
import { slugifyBlogValue } from "@/features/blog/lib/blog-body";
import { adminConfigured, readSession } from "@/libs/admin-session";
import {
  DuplicateBlogSlugError,
  deleteBlogPost,
  getBlogPostById,
  updateBlogPost,
  updateBlogPostStatus,
  type BlogPostStatus,
} from "@/libs/db/blog";
import {
  collectBlogMediaUrls,
  deleteOwnedMediaByUrl,
} from "@/libs/storage/s3-media";

export const dynamic = "force-dynamic";

const postSchema = z.object({
  slug: z.string().trim().min(1).max(120).optional(),
  categoryId: z.coerce.number().int().positive("Category is required"),
  title: z.string().trim().min(1, "Title is required").max(200),
  excerpt: z.string().trim().max(600).optional().default(""),
  body: z.string().trim().max(200000).optional().default(""),
  isoDate: z.string().trim().max(32).optional().default(""),
  readTime: z.string().trim().max(32).optional().default("5 min"),
  image: z
    .string()
    .trim()
    .max(500)
    .refine(
      (val) => !val || /^https?:\/\//i.test(val) || val.startsWith("/"),
      { message: "Image must start with http://, https://, or /" },
    )
    .optional()
    .default(""),
  imageAlt: z.string().trim().max(200).optional().default(""),
  keywords: z.string().trim().max(400).optional().default(""),
  status: z.enum(["draft", "published", "archived"]).optional().default("draft"),
  featured: z.boolean().optional().default(false),
  authorTrainerId: z.string().trim().min(1, "Written by is required"),
});

const statusOnlySchema = z.object({
  status: z.enum(["draft", "published", "archived"]),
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

  const existing = await getBlogPostById(numericId);
  if (!existing) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = postSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid post fields." },
      { status: 400 },
    );
  }

  const slug =
    slugifyBlogValue(parsed.data.slug || parsed.data.title) ||
    slugifyBlogValue(parsed.data.title);

  if (!slug) {
    return NextResponse.json({ error: "Slug is required." }, { status: 400 });
  }

  if (!(await isKnownTrainerId(parsed.data.authorTrainerId))) {
    return NextResponse.json(
      { error: "Pick a trainer from the list" },
      { status: 400 },
    );
  }

  try {
    const post = await updateBlogPost(numericId, {
      ...parsed.data,
      slug,
      isoDate:
        parsed.data.isoDate || existing.isoDate || new Date().toISOString().slice(0, 10),
    });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    revalidatePath("/blog");
    revalidatePath(`/blog/${existing.slug}`);
    revalidatePath(`/blog/${post.slug}`);
    revalidatePath("/sitemap-blog.xml");

    return NextResponse.json({ ok: true, post });
  } catch (error) {
    if (error instanceof DuplicateBlogSlugError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof Error && error.message === "Category not found.") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}

/**
 * Lightweight status change: archive / restore / publish without rewriting the post.
 */
export async function PATCH(request: Request, context: RouteContext) {
  const denied = await authorize();
  if (denied) return denied;

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const existing = await getBlogPostById(numericId);
  if (!existing) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = statusOnlySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid status." },
      { status: 400 },
    );
  }

  const nextStatus = parsed.data.status as BlogPostStatus;
  const post = await updateBlogPostStatus(numericId, nextStatus);
  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  revalidatePath("/blog");
  revalidatePath(`/blog/${existing.slug}`);
  revalidatePath(`/blog/${post.slug}`);
  revalidatePath("/sitemap-blog.xml");

  return NextResponse.json({ ok: true, post });
}

/**
 * Permanent delete — removes the row and owned Spaces media.
 */
export async function DELETE(_request: Request, context: RouteContext) {
  const denied = await authorize();
  if (denied) return denied;

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const existing = await getBlogPostById(numericId);
  if (!existing) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  const deleted = await deleteBlogPost(numericId);
  if (!deleted) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  const mediaUrls = collectBlogMediaUrls(existing.image, existing.body);
  await Promise.all(
    mediaUrls.map((url) => deleteOwnedMediaByUrl(url).catch(() => false)),
  );

  revalidatePath("/blog");
  revalidatePath(`/blog/${existing.slug}`);
  revalidatePath("/sitemap-blog.xml");

  return NextResponse.json({ ok: true });
}
