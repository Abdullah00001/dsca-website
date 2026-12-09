/**
 * @fileoverview Admin edit gallery category.
 */

import { notFound, redirect } from "next/navigation";
import { AdminGalleryCategoryFormView } from "@/features/gallery/components/admin-gallery-category-form-view";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";
import { getGalleryCategoryById } from "@/libs/db/gallery";

export const dynamic = "force-dynamic";

export default async function PortalGalleryEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();

  const category = await getGalleryCategoryById(numericId);
  if (!category) notFound();

  return (
    <AdminGalleryCategoryFormView mode="edit" initialCategory={category} />
  );
}
