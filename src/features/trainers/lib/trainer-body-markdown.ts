/**
 * @fileoverview Compose / flatten trainer story copy as Markdown.
 * @module features/trainers/lib/trainer-body-markdown
 */

import type { TrainerDetail } from "@/features/trainers/types/trainer-detail";

/**
 * Flattens intro parts to Markdown (links become `[text](href)`).
 */
export function introPartsToText(
  parts: TrainerDetail["intro"]["parts"] | undefined,
): string {
  if (!parts?.length) return "";
  return parts
    .map((paragraph) =>
      paragraph
        .map((part) =>
          part.href ? `[${part.text}](${part.href})` : part.text,
        )
        .join(""),
    )
    .join("\n\n");
}

/**
 * Builds the full editable description from structured profile sections.
 * Intro + founder quote + teaches + audience — same story the public page had.
 */
export function composeTrainerBodyMarkdown(profile: TrainerDetail): string {
  const blocks: string[] = [];

  const intro = introPartsToText(profile.intro.parts).trim();
  if (intro) blocks.push(intro);

  if (profile.quote?.paragraphs?.length) {
    blocks.push(profile.quote.paragraphs.map((p) => p.trim()).filter(Boolean).join("\n\n"));
  }

  if (profile.teaches?.items.length) {
    const lines = [`## ${profile.teaches.title}`];
    for (const item of profile.teaches.items) {
      lines.push(`### ${item.title}`, item.body.trim());
    }
    blocks.push(lines.join("\n\n"));
  }

  if (profile.audience) {
    const lines = [`## ${profile.audience.title}`];
    if (profile.audience.lead?.trim()) {
      lines.push(profile.audience.lead.trim());
    }
    for (const item of profile.audience.items) {
      lines.push(`- ${item.trim()}`);
    }
    blocks.push(lines.join("\n\n"));
  }

  return blocks.join("\n\n").trim();
}

/**
 * Preferred full description for the admin Markdown editor.
 */
export function trainerBodyMarkdown(
  profile: TrainerDetail | null | undefined,
): string {
  if (!profile) return "";
  const composed = composeTrainerBodyMarkdown(profile);
  const existing = profile.bodyMarkdown?.trim() || "";
  if (!existing) return composed;
  // Prefer composed when stored body is still the short intro-only migrate.
  if (composed && existing.length < composed.length * 0.75) return composed;
  return existing;
}
