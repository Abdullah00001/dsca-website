/**
 * @fileoverview Soft-fail public reader for the site announcement bar.
 * @module features/announcement/lib/announcement-public
 */

import "server-only";

import { unstable_noStore as noStore } from "next/cache";
import type { PublicAnnouncement } from "@/features/announcement/lib/announcement-public-types";
import {
  getAnnouncement,
  isAnnouncementDbConfigured,
} from "@/libs/db/announcement";

export type { PublicAnnouncement } from "@/features/announcement/lib/announcement-public-types";

const HIDDEN: PublicAnnouncement = {
  enabled: false,
  message: "",
  linkHref: "",
  linkLabel: "",
  dismissible: true,
  version: "",
};

/**
 * Active announcement for the public site chrome (soft-fail → hidden).
 */
export async function getPublicAnnouncement(): Promise<PublicAnnouncement> {
  noStore();
  if (!isAnnouncementDbConfigured()) return HIDDEN;
  try {
    const row = await getAnnouncement();
    const message = row.message.trim();
    if (!row.enabled || !message) return HIDDEN;
    return {
      enabled: true,
      message,
      linkHref: row.linkHref.trim(),
      linkLabel: row.linkLabel.trim(),
      dismissible: false,
      version: `${row.updatedAt}|${message}|${row.linkHref}|${row.linkLabel}`,
    };
  } catch (err) {
    console.error("[announcement-public] read failed", err);
    return HIDDEN;
  }
}
