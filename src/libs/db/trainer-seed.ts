/**
 * @fileoverview Canonical trainer seed rows (roster + rich profiles).
 * Source of truth for first-time DB fill and one-time profile migration.
 * @module libs/db/trainer-seed
 */

import "server-only";

import { composeTrainerBodyMarkdown } from "@/features/trainers/lib/trainer-body-markdown";
import type { TrainerDetail } from "@/features/trainers/types/trainer-detail";
import { ABDULLAH_AL_NAHID_DETAIL } from "@/libs/db/trainer-profiles/abdullah-al-nahid";
import { MEHEDY_HASAN_DETAIL } from "@/libs/db/trainer-profiles/mehedy-hasan";
import { MOTAHER_HOSSAIN_EBON_DETAIL } from "@/libs/db/trainer-profiles/motaher-hossain-ebon";
import { ZOBAYER_HOSEN_DETAIL } from "@/libs/db/trainer-profiles/zobayer-hosen";
import { PHOTO, TRAINER_IMAGE } from "@/libs/catalog";


export type TrainerSeedRow = {
  trainerKey: string;
  slug: string;
  name: string;
  role: string;
  bio: string;
  focus: string[];
  tone: string;
  image: string;
  imageAlt: string;
  sortOrder: number;
  status: "published";
  profile: TrainerDetail;
};

/** Roster fields previously mirrored from catalog `TRAINERS`. */
const ROSTER: Omit<
  TrainerSeedRow,
  "image" | "imageAlt" | "sortOrder" | "status" | "profile"
>[] = [
  {
    trainerKey: "zobayer",
    slug: "zobayer-hosen",
    name: "Zobayer Hosen",
    role: "Founder & CEO",
    bio: "Zobayer founded DSCA to professionalise Bangladesh's growing coffee industry. He built the academy from the ground up and led it through ISO 9001:2015 certification.",
    focus: ["Training standards", "Industry partnerships", "Academy vision"],
    tone: "c1",
  },
  {
    trainerKey: "mehedy",
    slug: "mehedy-hasan",
    name: "Mehedy Hasan",
    role: "Head of Academy Operations",
    bio: "Mehedy runs academy operations and trains both career-entry baristas and working café professionals. His focus is espresso technique, equipment handling and getting students to job-ready speed.",
    focus: ["Espresso technique", "Equipment handling", "Job-ready skills"],
    tone: "c2",
  },
  {
    trainerKey: "abdullah",
    slug: "abdullah-al-nahid",
    name: "Abdullah Al Nahid",
    role: "Coffee Brewing Specialist",
    bio: "Abdullah teaches precision espresso extraction, specialty brewing methods and latte art. Students come to him to sharpen the details that separate a good cup from a great one.",
    focus: ["Precision extraction", "Pour-over and V60", "Latte art"],
    tone: "c3",
  },
  {
    trainerKey: "motaher",
    slug: "motaher-hossain-ebon",
    name: "Motaher Hossain Ebon",
    role: "Head Barista Training Specialist",
    bio: "Motaher brings hands-on training experience with beginners and working café staff alike.",
    focus: ["Speed to competency", "Placement readiness", "Café workflow"],
    tone: "c4",
  },
];

const DETAILS_BY_SLUG: Record<string, TrainerDetail> = {
  [ZOBAYER_HOSEN_DETAIL.slug]: ZOBAYER_HOSEN_DETAIL,
  [MEHEDY_HASAN_DETAIL.slug]: MEHEDY_HASAN_DETAIL,
  [ABDULLAH_AL_NAHID_DETAIL.slug]: ABDULLAH_AL_NAHID_DETAIL,
  [MOTAHER_HOSSAIN_EBON_DETAIL.slug]: MOTAHER_HOSSAIN_EBON_DETAIL,
};

/**
 * Ensures profile JSON carries the full story as Markdown for admin + public.
 */
export function enrichTrainerProfile(detail: TrainerDetail): TrainerDetail {
  return {
    ...detail,
    bodyMarkdown: composeTrainerBodyMarkdown(detail),
    media: detail.media ?? {
      src: PHOTO.lounge,
      alt: "Training floor at Dhaka Specialty Coffee Academy",
    },
  };
}

/**
 * Builds seed rows from the embedded roster + profile documents.
 */
export function buildTrainerSeedRows(): TrainerSeedRow[] {
  return ROSTER.map((trainer, index) => {
    const detail = DETAILS_BY_SLUG[trainer.slug];
    if (!detail) {
      throw new Error(`Missing trainer profile for slug ${trainer.slug}`);
    }
    const image = TRAINER_IMAGE[trainer.trainerKey] || "";
    return {
      ...trainer,
      image,
      imageAlt: `${trainer.name}, ${trainer.role}`,
      sortOrder: index,
      status: "published",
      profile: enrichTrainerProfile({ ...detail, slug: trainer.slug }),
    };
  });
}
