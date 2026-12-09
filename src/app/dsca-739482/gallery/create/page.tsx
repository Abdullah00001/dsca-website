/**
 * @fileoverview Admin create gallery category.
 */

import { redirect } from "next/navigation";
import { AdminGalleryCategoryFormView } from "@/features/gallery/components/admin-gallery-category-form-view";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";

export const dynamic = "force-dynamic";

export default async function PortalGalleryCreatePage() {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }

  return <AdminGalleryCategoryFormView mode="create" />;
}
