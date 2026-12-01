/**
 * @fileoverview Trainers Service Layer
 * @module features/trainers/services
 */

import { ABDULLAH_AL_NAHID_DETAIL } from "@/features/trainers/lib/details/abdullah-al-nahid";
import { MEHEDY_HASAN_DETAIL } from "@/features/trainers/lib/details/mehedy-hasan";
import { MOTAHER_HOSSAIN_EBON_DETAIL } from "@/features/trainers/lib/details/motaher-hossain-ebon";
import { ZOBAYER_HOSEN_DETAIL } from "@/features/trainers/lib/details/zobayer-hosen";
import type { TrainerDetail, TrainersItem } from "../types";

const TRAINER_DETAILS: readonly TrainerDetail[] = [
  ZOBAYER_HOSEN_DETAIL,
  MEHEDY_HASAN_DETAIL,
  ABDULLAH_AL_NAHID_DETAIL,
  MOTAHER_HOSSAIN_EBON_DETAIL,
];

/**
 * Rich profile document for a trainer slug, or null when using the catalog fallback.
 *
 * @param slug - Trainer route slug.
 * @returns Profile detail document, or null.
 */
export function getTrainerDetail(slug: string): TrainerDetail | null {
  return TRAINER_DETAILS.find((detail) => detail.slug === slug) ?? null;
}

/**
 * Fetches Trainers data items with simulated latency.
 */
export async function getTrainersItems(): Promise<TrainersItem[]> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  return [
    {
      id: "1",
      name: "Sample Trainers Item",
      status: "active",
      createdAt: new Date().toISOString(),
    },
  ];
}
