/**
 * @fileoverview Public trainer reads from DB (published only).
 * @module features/trainers/lib/trainers-public
 */

import "server-only";

import { trainerBodyMarkdown } from "@/features/trainers/lib/trainer-body-markdown";
import type { TrainerDetail } from "@/features/trainers/types/trainer-detail";
import type { HomeTrainer } from "@/features/home/lib/trainers-content";
import {
  getPublishedTrainerBySlug,
  isTrainersDbConfigured,
  listPublishedTrainers,
  type TrainerRecord,
} from "@/libs/db/trainers";
import { trainerPath, type CatalogTrainer } from "@/libs/catalog";

/** Public trainer shape used by views + JSON-LD. */
export type PublicTrainer = {
  key: string;
  slug: string;
  name: string;
  role: string;
  bio: string;
  focus: string[];
  tone: string;
  image: string;
  imageAlt: string;
  sortOrder: number;
  detail: TrainerDetail | null;
};

function toPublic(record: TrainerRecord): PublicTrainer {
  return {
    key: record.trainerKey,
    slug: record.slug,
    name: record.name,
    role: record.role,
    bio: record.bio,
    focus: record.focus,
    tone: record.tone,
    image: record.image,
    imageAlt: record.imageAlt || `${record.name}, ${record.role}`,
    sortOrder: record.sortOrder,
    detail: record.profile
      ? {
          ...record.profile,
          slug: record.slug,
          bodyMarkdown: trainerBodyMarkdown(record.profile),
        }
      : null,
  };
}

/**
 * Catalog-shaped adapter for components still typed on CatalogTrainer.
 */
export function toCatalogTrainer(trainer: PublicTrainer): CatalogTrainer {
  return {
    id: trainer.key,
    slug: trainer.slug,
    n: trainer.name,
    r: trainer.role,
    g: trainer.tone,
    b: trainer.bio,
    f: trainer.focus,
  };
}

async function safePublished(): Promise<TrainerRecord[]> {
  if (!isTrainersDbConfigured()) return [];
  try {
    return await listPublishedTrainers();
  } catch (err) {
    console.error("[trainers-public] listPublishedTrainers failed", err);
    return [];
  }
}

/**
 * All published trainers (sorted).
 */
export async function getPublicTrainers(): Promise<PublicTrainer[]> {
  const rows = await safePublished();
  return rows.map(toPublic);
}

/**
 * One published trainer by slug, or undefined.
 */
export async function resolvePublicTrainer(
  slug: string,
): Promise<PublicTrainer | undefined> {
  if (!isTrainersDbConfigured()) return undefined;
  try {
    const row = await getPublishedTrainerBySlug(slug);
    return row ? toPublic(row) : undefined;
  } catch (err) {
    console.error("[trainers-public] resolvePublicTrainer failed", err);
    return undefined;
  }
}

/**
 * Slugs for sitemap / static params.
 */
export async function listPublicTrainerSlugs(): Promise<string[]> {
  const trainers = await getPublicTrainers();
  return trainers.map((trainer) => trainer.slug);
}

/**
 * Home band cards from published trainers.
 */
export async function getHomeTrainers(): Promise<HomeTrainer[]> {
  const trainers = await getPublicTrainers();
  return trainers.map((trainer) => ({
    id: trainer.key,
    name: trainer.name,
    role: trainer.role,
    image: trainer.image,
    href: trainerPath(trainer),
    bio: trainer.bio,
  }));
}
