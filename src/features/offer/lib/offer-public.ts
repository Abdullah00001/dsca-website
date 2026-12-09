/**
 * @fileoverview Soft-fail public reader for the site offer popup.
 * @module features/offer/lib/offer-public
 */

import "server-only";

import { unstable_noStore as noStore } from "next/cache";
import type { PublicOffer } from "@/features/offer/lib/offer-public-types";
import { getOffer, isOfferDbConfigured } from "@/libs/db/offer";

export type { PublicOffer } from "@/features/offer/lib/offer-public-types";

const HIDDEN: PublicOffer = {
  enabled: false,
  imageUrl: "",
  linkHref: "",
  delayMs: 2000,
  version: "",
};

/**
 * Active offer popup for the public site (soft-fail → hidden).
 */
export async function getPublicOffer(): Promise<PublicOffer> {
  noStore();
  if (!isOfferDbConfigured()) return HIDDEN;
  try {
    const row = await getOffer();
    const imageUrl = row.imageUrl.trim();
    if (!row.enabled || !imageUrl) return HIDDEN;
    return {
      enabled: true,
      imageUrl,
      linkHref: row.linkHref.trim(),
      delayMs: row.delayMs,
      version: `${row.updatedAt}|${imageUrl}|${row.linkHref}`,
    };
  } catch (err) {
    console.error("[offer-public] read failed", err);
    return HIDDEN;
  }
}
