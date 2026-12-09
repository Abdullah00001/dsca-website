/**
 * @fileoverview Admin manage photos for one gallery category.
 */

import { notFound, redirect } from "next/navigation";
import { AdminGalleryImagesView } from "@/features/gallery/components/admin-gallery-images-view";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";
import {
  getGalleryCategoryById,
  listGalleryImages,
} from "@/libs/db/gallery";

export const dynamic = "force-dynamic";

export default async function PortalGalleryImagesPage({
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

  const images = await listGalleryImages(numericId);

  return (
    <AdminGalleryImagesView category={category} initialImages={images} />
  );
}
