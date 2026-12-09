/**
 * @fileoverview Admin list + create API for trainers.
 */

import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { slugifyBlogValue } from "@/features/blog/lib/blog-body";
import { adminConfigured, readSession } from "@/libs/admin-session";
import {
  DuplicateTrainerError,
  createTrainer,
  listTrainers,
} from "@/libs/db/trainers";
import type { TrainerDetail } from "@/features/trainers/types/trainer-detail";

export const dynamic = "force-dynamic";

const trainerSchema = z.object({
  trainerKey: z.string().trim().min(1).max(64).optional(),
  slug: z.string().trim().min(1).max(120).optional(),
  name: z.string().trim().min(1, "Name is required").max(120),
  role: z.string().trim().max(120).optional().default(""),
  bio: z.string().trim().max(2000).optional().default(""),
  focus: z.array(z.string().trim().max(80)).max(20).optional().default([]),
  tone: z.string().trim().max(16).optional().default("c1"),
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
  sortOrder: z.coerce.number().int().optional().default(0),
  status: z.enum(["draft", "published", "archived"]).optional().default("draft"),
  profile: z.record(z.string(), z.unknown()).nullable().optional(),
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

  const data = await listTrainers({ query, status, page, limit });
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

  const parsed = trainerSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid trainer fields." },
      { status: 400 },
    );
  }

  const slug =
    slugifyBlogValue(parsed.data.slug || parsed.data.name) ||
    slugifyBlogValue(parsed.data.name);
  const trainerKey =
    slugifyBlogValue(parsed.data.trainerKey || slug).replace(/-/g, "") ||
    slug.replace(/-/g, "");

  if (!slug || !trainerKey) {
    return NextResponse.json({ error: "Slug and key are required." }, { status: 400 });
  }

  try {
    const trainer = await createTrainer({
      ...parsed.data,
      slug,
      trainerKey,
      profile: (parsed.data.profile as TrainerDetail | null | undefined) ?? null,
    });

    revalidatePath("/trainers");
    revalidatePath(`/trainers/${trainer.slug}`);
    revalidatePath("/");
    revalidatePath("/sitemap-trainers.xml");

    return NextResponse.json({ ok: true, trainer }, { status: 201 });
  } catch (error) {
    if (error instanceof DuplicateTrainerError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}
