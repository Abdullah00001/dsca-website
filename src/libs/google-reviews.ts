/**
 * @fileoverview Live Google rating, review count, and author avatars.
 * @module libs/google-reviews
 */

import { cache } from "react";
import { GOOGLE_PLACE_ID } from "@/features/home/lib/reviews-content";

/** Rating, total review count, and author photo map from the academy listing. */
export type GoogleReviewSummary = {
  rating: number;
  count: number;
  /** Normalized author name → Google profile photo URL. */
  avatars: Record<string, string>;
};

const PLACE_PAGE = `https://www.google.com/maps/place/?q=place_id:${GOOGLE_PLACE_ID}&hl=en`;
const TTL_MS = 60 * 60 * 1000;
/** Bound a cold Google read so a slow listing cannot hold the first HTML. */
const FETCH_TIMEOUT_MS = 2000;

let cached: { at: number; value: GoogleReviewSummary } | null = null;

/**
 * Stable key for matching a curated review name to a Google author.
 *
 * @param name - Display name.
 * @returns Lowercased, collapsed whitespace.
 */
export function reviewAuthorKey(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * Accepts a rating and a review count only when both are usable.
 *
 * @param rating - Candidate rating.
 * @param count - Candidate review count.
 * @param avatars - Optional author photo map.
 * @returns Summary, or null.
 */
function asSummary(
  rating: unknown,
  count: unknown,
  avatars: Record<string, string> = {},
): GoogleReviewSummary | null {
  if (typeof rating !== "number" || typeof count !== "number") {
    return null;
  }
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return null;
  }
  if (!Number.isInteger(count) || count < 1) {
    return null;
  }
  return { rating, count, avatars };
}

/**
 * Builds an author → photo map from Places review rows.
 *
 * @param entries - Name + photo pairs.
 * @returns Normalized map (empty when nothing usable).
 */
function avatarMap(
  entries: ReadonlyArray<{ name?: unknown; photo?: unknown }>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const entry of entries) {
    if (typeof entry.name !== "string" || typeof entry.photo !== "string") {
      continue;
    }
    const name = entry.name.trim();
    const photo = entry.photo.trim();
    if (!name || !photo) {
      continue;
    }
    out[reviewAuthorKey(name)] = photo;
  }
  return out;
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
      "X-Goog-FieldMask":
        "rating,userRatingCount,reviews.authorAttribution.displayName,reviews.authorAttribution.photoUri",
    },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (modern.ok) {
    const data = (await modern.json()) as {
      rating?: unknown;
      userRatingCount?: unknown;
      reviews?: Array<{
        authorAttribution?: { displayName?: unknown; photoUri?: unknown };
      }>;
    };
    const avatars = avatarMap(
      (data.reviews ?? []).map((review) => ({
        name: review.authorAttribution?.displayName,
        photo: review.authorAttribution?.photoUri,
      })),
    );
    const summary = asSummary(data.rating, data.userRatingCount, avatars);
    if (summary) {
      return summary;
    }
  }

  const legacy = await fetch(
    `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=rating,user_ratings_total,reviews&key=${encodeURIComponent(key)}`,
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
    result?: {
      rating?: unknown;
      user_ratings_total?: unknown;
      reviews?: Array<{
        author_name?: unknown;
        profile_photo_url?: unknown;
      }>;
    };
  };
  if (data.status !== "OK") {
    return null;
  }
  const avatars = avatarMap(
    (data.result?.reviews ?? []).map((review) => ({
      name: review.author_name,
      photo: review.profile_photo_url,
    })),
  );
  return asSummary(
    data.result?.rating,
    data.result?.user_ratings_total,
    avatars,
  );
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
  return asSummary(Number(match[2]), Number(match[1].replaceAll(",", "")), {});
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
