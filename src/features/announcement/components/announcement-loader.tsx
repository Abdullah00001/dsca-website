/**
 * @fileoverview Async announcement strip for streaming site chrome.
 * @module features/announcement/components/announcement-loader
 */

import { AnnouncementBar } from "@/features/announcement/components/announcement-bar";
import { getPublicAnnouncement } from "@/features/announcement/lib/announcement-public";

/**
 * Server slot: loads the public announcement without blocking the shell.
 *
 * @returns Announcement bar, or null when disabled / unavailable.
 */
export async function AnnouncementLoader() {
  const announcement = await getPublicAnnouncement();
  if (!announcement.enabled) {
    return null;
  }
  return <AnnouncementBar announcement={announcement} />;
}
