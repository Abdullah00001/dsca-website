/**
 * @fileoverview Home page ticker — shared {@link Marquee} with the home word list.
 * @module features/home/components/home-marquee
 */

import { Marquee } from "@/components/ui/marquee";
import { HOME_MARQUEE_ITEMS } from "@/features/home/lib/marquee-content";
import { formatGoogleRating } from "@/libs/google-rating";
import type { GoogleReviewSummary } from "@/libs/google-reviews";

/**
 * Props for {@link HomeMarquee}.
 */
export type HomeMarqueeProps = {
  /** Live Google listing summary. The star line stays generic when this is missing. */
  google?: GoogleReviewSummary | null;
};

/**
 * Full-bleed home ticker. The Google line uses the same rating and count as the stats band.
 *
 * @param props - Optional live Google summary.
 * @returns Home marquee strip.
 */
export function HomeMarquee({ google }: HomeMarqueeProps) {
  const items = HOME_MARQUEE_ITEMS.map((item) =>
    item === "5 stars on Google" && google
      ? `${formatGoogleRating(google.rating)} stars on Google (${google.count} reviews)`
      : item,
  );

  return <Marquee items={items} />;
}
