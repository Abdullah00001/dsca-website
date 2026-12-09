/**
 * @fileoverview Public offer popup payload types.
 * @module features/offer/lib/offer-public-types
 */

export type PublicOffer = {
  enabled: boolean;
  imageUrl: string;
  /** Optional click-through when the image is pressed. */
  linkHref: string;
  delayMs: number;
  /** Stable fingerprint so a new offer reappears after dismiss. */
  version: string;
};
