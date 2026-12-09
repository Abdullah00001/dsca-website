/**
 * @fileoverview Resolve trainers for blog “Written by” attribution (server-only).
 * @module features/blog/lib/blog-author
 */

import "server-only";

import type { BlogAuthor } from "@/features/blog/lib/blog-author-types";
import {
  getTrainerByKey,
  listPublishedTrainers,
  type TrainerRecord,
} from "@/libs/db/trainers";
import { TRAINER_IMAGE } from "@/libs/catalog";

export type { BlogAuthor } from "@/features/blog/lib/blog-author-types";

const DEFAULT_TRAINER_ID = "abdullah";

function recordToAuthor(trainer: TrainerRecord): BlogAuthor {
  return {
    id: trainer.trainerKey,
    slug: trainer.slug,
    name: trainer.name,
    role: trainer.role,
    image: trainer.image || TRAINER_IMAGE[trainer.trainerKey] || "",
  };
}

function hardcodedFallbackAuthor(trainerId: string): BlogAuthor {
  return {
    id: trainerId || DEFAULT_TRAINER_ID,
    slug: "abdullah-al-nahid",
    name: "Abdullah Al Nahid",
    role: "Coffee Brewing Specialist",
    image: TRAINER_IMAGE.abdullah || "",
  };
}

/** Published trainers for the admin Written by select. */
export async function listBlogAuthorOptions(): Promise<readonly BlogAuthor[]> {
  try {
    const trainers = await listPublishedTrainers();
    if (trainers.length > 0) {
      return trainers.map(recordToAuthor);
    }
  } catch (err) {
    console.error("[blog-author] listBlogAuthorOptions failed", err);
  }
  return [hardcodedFallbackAuthor(DEFAULT_TRAINER_ID)];
}

/**
 * Resolve a stored trainer key to display fields.
 * Falls back to Abdullah then first published roster entry.
 */
export async function resolveBlogAuthor(
  trainerId: string | null | undefined,
): Promise<BlogAuthor> {
  const clean = (trainerId ?? "").trim();
  try {
    if (clean) {
      const byKey = await getTrainerByKey(clean);
      if (byKey) return recordToAuthor(byKey);
    }
    const published = await listPublishedTrainers();
    const preferred =
      published.find((t) => t.trainerKey === DEFAULT_TRAINER_ID) || published[0];
    if (preferred) return recordToAuthor(preferred);
  } catch (err) {
    console.error("[blog-author] resolveBlogAuthor failed", err);
  }

  return hardcodedFallbackAuthor(clean || DEFAULT_TRAINER_ID);
}

export async function isKnownTrainerId(trainerId: string): Promise<boolean> {
  const clean = trainerId.trim();
  if (!clean) return false;
  try {
    const match = await getTrainerByKey(clean);
    if (match) return true;
  } catch {
    // fall through
  }
  return false;
}
