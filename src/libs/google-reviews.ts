/**
 * @fileoverview Live Google rating and review count for the home marquees.
 * @module libs/google-reviews
 */

import { GOOGLE_PLACE_ID } from "@/features/home/lib/reviews-content";

/** Rating and total review count from the public Google listing. */
export type GoogleReviewSummary = {
  rating: number;
  count: number;
};

const PLACE_PAGE = `https://www.google.com/maps/place/?q=place_id:${GOOGLE_PLACE_ID}&hl=en`;
const TTL_MS = 60 * 60 * 1000;

let cached: { at: number; value: GoogleReviewSummary } | null = null;

/**
 * Reads the current rating and review count from Google Maps.
 * Cached for an hour. Returns null when Google does not answer.
 *
 * @returns Listing summary, or null.
 */
export async function getGoogleReviewSummary(): Promise<GoogleReviewSummary | null> {
  if (cached && Date.now() - cached.at < TTL_MS) {
    return cached.value;
  }

  try {
    const page = await fetch(PLACE_PAGE, {
      headers: { "User-Agent": "Mozilla/5.0", "Accept-Language": "en" },
      cache: "no-store",
    });
    if (!page.ok) {
      return cached?.value ?? null;
    }

    const html = await page.text();
    const start = html.indexOf("/maps/preview/place?");
    const end = html.indexOf('"', start);
    if (start < 0 || end < 0) {
      return cached?.value ?? null;
    }

    const preview =
      "https://www.google.com" + html.slice(start, end).replaceAll("&amp;", "&");
    const detail = await fetch(preview, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        Referer: "https://www.google.com/maps",
      },
      cache: "no-store",
    });
    if (!detail.ok) {
      return cached?.value ?? null;
    }

    const body = await detail.text();
    const match = body.match(
      /null,"([\d,]+) reviews",null,"[^"]*"\]?,null,null,null,([0-9.]+),(\d+)/,
    );
    if (!match) {
      return cached?.value ?? null;
    }

    const count = Number(match[1].replaceAll(",", ""));
    const rating = Number(match[2]);
    if (!Number.isInteger(count) || count < 1 || !Number.isFinite(rating)) {
      return cached?.value ?? null;
    }

    const value = { rating, count };
    cached = { at: Date.now(), value };
    return value;
  } catch {
    return cached?.value ?? null;
  }
}
