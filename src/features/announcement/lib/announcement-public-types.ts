/**
 * @fileoverview Public announcement bar payload types.
 * @module features/announcement/lib/announcement-public-types
 */

export type PublicAnnouncement = {
  enabled: boolean;
  message: string;
  linkHref: string;
  linkLabel: string;
  dismissible: boolean;
  /** Stable fingerprint so a new message reappears after dismiss. */
  version: string;
};
