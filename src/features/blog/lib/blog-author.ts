/**
 * @fileoverview Resolve catalog trainers for blog “Written by” attribution.
 * @module features/blog/lib/blog-author
 */

import { TRAINER_IMAGE, TRAINERS, type CatalogTrainer } from "@/libs/catalog";

export type BlogAuthor = {
  id: string;
  slug: string;
  name: string;
  role: string;
  image: string;
};

const DEFAULT_TRAINER_ID = "abdullah";

function toAuthor(trainer: CatalogTrainer): BlogAuthor {
  return {
    id: trainer.id,
    slug: trainer.slug,
    name: trainer.n,
    role: trainer.r,
    image: TRAINER_IMAGE[trainer.id] || TRAINER_IMAGE.abdullah || "",
  };
}

/** Trainers available in the admin Written by select. */
export function listBlogAuthorOptions(): readonly BlogAuthor[] {
  return TRAINERS.map(toAuthor);
}

/**
 * Resolve a stored trainer id to display fields.
 * Falls back to Abdullah (current public default) then first roster entry.
 */
export function resolveBlogAuthor(
  trainerId: string | null | undefined,
): BlogAuthor {
  const clean = (trainerId ?? "").trim();
  const match =
    TRAINERS.find((trainer) => trainer.id === clean) ||
    TRAINERS.find((trainer) => trainer.id === DEFAULT_TRAINER_ID) ||
    TRAINERS[0];
  if (!match) {
    return {
      id: DEFAULT_TRAINER_ID,
      slug: "abdullah-al-nahid",
      name: "Abdullah Al Nahid",
      role: "Coffee Brewing Specialist",
      image: TRAINER_IMAGE.abdullah || "",
    };
  }
  return toAuthor(match);
}

export function isKnownTrainerId(trainerId: string): boolean {
  return TRAINERS.some((trainer) => trainer.id === trainerId.trim());
}
