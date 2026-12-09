/**
 * @fileoverview Admin list + create API for blog posts.
 */

import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isKnownTrainerId } from "@/features/blog/lib/blog-author";
import { slugifyBlogValue } from "@/features/blog/lib/blog-body";
import { adminConfigured, readSession } from "@/libs/admin-session";
import {
  DuplicateBlogSlugError,
  createBlogPost,
  listBlogPosts,
} from "@/libs/db/blog";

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
  const query = searchParams.get("q") ?? "";
  const statusParam = searchParams.get("status") ?? "all";
  const status =
    statusParam === "draft" ||
    statusParam === "published" ||
    statusParam === "archived"
      ? statusParam
      : "all";
  const page = Number(searchParams.get("page") ?? "1") || 1;
  const limit = Number(searchParams.get("limit") ?? "25") || 25;

  const data = await listBlogPosts({ query, status, page, limit });
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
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
    const post = await createBlogPost({
      ...parsed.data,
      slug,
      isoDate:
        parsed.data.isoDate || new Date().toISOString().slice(0, 10),
    });

    revalidatePath("/blog");
    revalidatePath(`/blog/${post.slug}`);
    revalidatePath("/sitemap-blog.xml");

    return NextResponse.json({ ok: true, post }, { status: 201 });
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
