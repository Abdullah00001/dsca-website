/**
 * @fileoverview Admin gallery categories list (`/dsca-739482/gallery`).
 */

import { redirect } from "next/navigation";
import { AdminGalleryListView } from "@/features/gallery/components/admin-gallery-list-view";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";
import { listGalleryCategories } from "@/libs/db/gallery";

export const dynamic = "force-dynamic";

export default async function PortalGalleryListPage() {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }

  let items: Awaited<ReturnType<typeof listGalleryCategories>> = [];
  try {
    items = await listGalleryCategories();
  } catch (err) {
    console.error("[admin gallery] list failed", err);
  }

  return <AdminGalleryListView initialItems={items} />;
}
