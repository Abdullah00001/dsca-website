/**
 * @fileoverview Async offer popup for streaming site chrome.
 * @module features/offer/components/offer-loader
 */

import { OfferPopup } from "@/features/offer/components/offer-popup";
import { getPublicOffer } from "@/features/offer/lib/offer-public";

/**
 * Server slot: loads the public offer without blocking the shell / LCP.
 *
 * @returns Offer popup, or null when disabled / unavailable.
 */
export async function OfferLoader() {
  const offer = await getPublicOffer();
  if (!offer.enabled) {
    return null;
  }
  return <OfferPopup offer={offer} />;
}
