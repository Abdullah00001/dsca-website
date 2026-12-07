/**
 * @fileoverview Display formatting for a Google rating.
 * @module libs/google-rating
 */

/**
 * Renders a Google rating the way the listing does: `5` or `4.9`.
 *
 * @param rating - Rating from 1 to 5.
 * @returns Short rating text.
 */
export function formatGoogleRating(rating: number): string {
  const rounded = Math.round(rating * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}
