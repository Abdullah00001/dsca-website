/**
 * @fileoverview Admin update + status + delete API for one trainer.
 */

import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { slugifyBlogValue } from "@/features/blog/lib/blog-body";
import type { TrainerDetail } from "@/features/trainers/types/trainer-detail";
import { adminConfigured, readSession } from "@/libs/admin-session";
import {
  DuplicateTrainerError,
  deleteTrainer,
  getTrainerById,
  updateTrainer,
  updateTrainerStatus,
  type TrainerStatus,
} from "@/libs/db/trainers";
import { deleteOwnedMediaByUrl } from "@/libs/storage/s3-media";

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

function revalidateTrainerPaths(slugs: string[]) {
  revalidatePath("/trainers");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/sitemap-trainers.xml");
  for (const slug of slugs) {
    if (slug) revalidatePath(`/trainers/${slug}`);
  }
}

export async function PUT(request: Request, context: RouteContext) {
  const denied = await authorize();
  if (denied) return denied;

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const existing = await getTrainerById(numericId);
  if (!existing) {
    return NextResponse.json({ error: "Trainer not found" }, { status: 404 });
  }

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
    slugifyBlogValue(parsed.data.trainerKey || existing.trainerKey).replace(
      /-/g,
      "",
    ) || existing.trainerKey;

  if (!slug || !trainerKey) {
    return NextResponse.json({ error: "Slug and key are required." }, { status: 400 });
  }

  try {
    const trainer = await updateTrainer(numericId, {
      ...parsed.data,
      slug,
      trainerKey,
      profile:
        parsed.data.profile !== undefined
          ? ((parsed.data.profile as TrainerDetail | null) ?? null)
          : existing.profile,
    });
    if (!trainer) {
      return NextResponse.json({ error: "Trainer not found" }, { status: 404 });
    }

    revalidateTrainerPaths([existing.slug, trainer.slug]);
    return NextResponse.json({ ok: true, trainer });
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

export async function PATCH(request: Request, context: RouteContext) {
  const denied = await authorize();
  if (denied) return denied;

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const existing = await getTrainerById(numericId);
  if (!existing) {
    return NextResponse.json({ error: "Trainer not found" }, { status: 404 });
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

  const trainer = await updateTrainerStatus(
    numericId,
    parsed.data.status as TrainerStatus,
  );
  if (!trainer) {
    return NextResponse.json({ error: "Trainer not found" }, { status: 404 });
  }

  revalidateTrainerPaths([existing.slug, trainer.slug]);
  return NextResponse.json({ ok: true, trainer });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const denied = await authorize();
  if (denied) return denied;

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const existing = await getTrainerById(numericId);
  if (!existing) {
    return NextResponse.json({ error: "Trainer not found" }, { status: 404 });
  }

  const deleted = await deleteTrainer(numericId);
  if (!deleted) {
    return NextResponse.json({ error: "Trainer not found" }, { status: 404 });
  }

  if (existing.image) {
    await deleteOwnedMediaByUrl(existing.image).catch(() => false);
  }

  revalidateTrainerPaths([existing.slug]);
  return NextResponse.json({ ok: true });
}
