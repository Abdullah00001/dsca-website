/**
 * @fileoverview Admin announcement bar editor (`/dsca-739482/announcement`).
 */

import { redirect } from "next/navigation";
import { AdminAnnouncementView } from "@/features/announcement/components/admin-announcement-view";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";
import { getAnnouncement } from "@/libs/db/announcement";

export const dynamic = "force-dynamic";

export default async function PortalAnnouncementPage() {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }

  const initial = await getAnnouncement();
  return <AdminAnnouncementView initial={initial} />;
}
