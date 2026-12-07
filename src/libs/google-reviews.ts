/**
 * @fileoverview Live Google rating and review count.
 * @module libs/google-reviews
 */

import { cache } from "react";
import { GOOGLE_PLACE_ID } from "@/features/home/lib/reviews-content";

/** Rating and total review count from the academy's Google listing. */
export type GoogleReviewSummary = {
  rating: number;
  count: number;
};

const PLACE_PAGE = `https://www.google.com/maps/place/?q=place_id:${GOOGLE_PLACE_ID}&hl=en`;
const TTL_MS = 60 * 60 * 1000;
/** Bound a cold Google read so a slow listing cannot hold the first HTML. */
const FETCH_TIMEOUT_MS = 2000;

let cached: { at: number; value: GoogleReviewSummary } | null = null;

/**
 * Accepts a rating and a review count only when both are usable.
 *
 * @param rating - Candidate rating.
 * @param count - Candidate review count.
 * @returns Summary, or null.
 */
function asSummary(rating: unknown, count: unknown): GoogleReviewSummary | null {
  if (typeof rating !== "number" || typeof count !== "number") {
    return null;
  }
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return null;
  }
  if (!Number.isInteger(count) || count < 1) {
    return null;
  }
  return { rating, count };
}

/**
 * Place Details from the Places API (New), then the legacy Place Details API.
 * Both use `GOOGLE_PLACES_API_KEY`. Returns null when the key is unset or Google refuses.
 *
 * @returns Listing summary, or null.
 */
async function fromPlacesApi(): Promise<GoogleReviewSummary | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) {
    return null;
  }

  const placeId = encodeURIComponent(GOOGLE_PLACE_ID);
  const modern = await fetch(`https://places.googleapis.com/v1/places/${placeId}`, {
    headers: {
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "rating,userRatingCount",
    },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (modern.ok) {
    const data = (await modern.json()) as {
      rating?: unknown;
      userRatingCount?: unknown;
    };
    const summary = asSummary(data.rating, data.userRatingCount);
    if (summary) {
      return summary;
    }
  }

  const legacy = await fetch(
    `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=rating,user_ratings_total&key=${encodeURIComponent(key)}`,
    {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    },
  );
  if (!legacy.ok) {
    return null;
  }
  const data = (await legacy.json()) as {
    status?: string;
    result?: { rating?: unknown; user_ratings_total?: unknown };
  };
  if (data.status !== "OK") {
    return null;
  }
  return asSummary(data.result?.rating, data.result?.user_ratings_total);
}

/**
 * Reads the public Maps listing when no Places API key is configured.
 * The preview token is used immediately and is not cached on its own.
 *
 * @returns Listing summary, or null.
 */
async function fromPublicListing(): Promise<GoogleReviewSummary | null> {
  const page = await fetch(PLACE_PAGE, {
    headers: { "User-Agent": "Mozilla/5.0", "Accept-Language": "en" },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!page.ok) {
    return null;
  }

  const html = await page.text();
  const start = html.indexOf("/maps/preview/place?");
  const end = html.indexOf('"', start);
  if (start < 0 || end < 0) {
    return null;
  }

  const preview =
    "https://www.google.com" + html.slice(start, end).replaceAll("&amp;", "&");
  const detail = await fetch(preview, {
    headers: {
      "User-Agent": "Mozilla/5.0",
      Referer: "https://www.google.com/maps",
    },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!detail.ok) {
    return null;
  }

  const body = await detail.text();
  const match = body.match(
    /null,"([\d,]+) reviews",null,"[^"]*"\]?,null,null,null,([0-9.]+),(\d+)/,
  );
  if (!match) {
    return null;
  }
  return asSummary(Number(match[2]), Number(match[1].replaceAll(",", "")));
}

/**
 * Current Google rating and review count for the academy.
 * Uses the Places API when `GOOGLE_PLACES_API_KEY` is set, and the public
 * listing otherwise. The result is reused for an hour.
 *
 * @returns Listing summary, or null when Google does not answer.
 */
async function loadGoogleReviewSummary(): Promise<GoogleReviewSummary | null> {
  if (cached && Date.now() - cached.at < TTL_MS) {
    return cached.value;
  }

  try {
    const value = (await fromPlacesApi()) ?? (await fromPublicListing());
    if (!value) {
      return cached?.value ?? null;
    }
    cached = { at: Date.now(), value };
    return value;
  } catch {
    return cached?.value ?? null;
  }
}

/**
 * One shared read per request. The listing itself is reused for an hour.
 */
export const getGoogleReviewSummary = cache(loadGoogleReviewSummary);
