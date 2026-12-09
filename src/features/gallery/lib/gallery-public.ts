/**
 * @fileoverview Public gallery reads from DB (soft-fail).
 * @module features/gallery/lib/gallery-public
 */

import "server-only";

import type { GalleryItem } from "@/features/home/lib/gallery-content";
import type {
  PublicGalleryChapter,
  PublicGalleryPayload,
  PublicGalleryShot,
} from "@/features/gallery/lib/gallery-public-types";
import {
  isGalleryDbConfigured,
  listGalleryImages,
  listPublicGalleryCategories,
  type GalleryCategoryRecord,
  type GalleryImageRecord,
} from "@/libs/db/gallery";

export type {
  PublicGalleryChapter,
  PublicGalleryFilter,
  PublicGalleryPayload,
  PublicGalleryShot,
} from "@/features/gallery/lib/gallery-public-types";

function toShot(image: GalleryImageRecord): PublicGalleryShot {
  const caption = image.caption.trim();
  return {
    id: String(image.id),
    category: image.categoryLabel,
    categorySlug: image.categorySlug,
    // Empty caption = no figcaption under the public card (badge still shows category).
    caption,
    alt: image.alt.trim() || caption || image.categoryLabel,
    src: image.src,
  };
}

function emptyPayload(): PublicGalleryPayload {
  return { filters: ["All"], chapters: [], shots: [] };
}

/**
 * Categories with photos + all images for /gallery.
 */
export async function getPublicGallery(): Promise<PublicGalleryPayload> {
  if (!isGalleryDbConfigured()) return emptyPayload();
  try {
    const [categories, images] = await Promise.all([
      listPublicGalleryCategories(),
      listGalleryImages(),
    ]);
    return buildPayload(categories, images);
  } catch (err) {
    console.error("[gallery-public] getPublicGallery failed", err);
    return emptyPayload();
  }
}

function buildPayload(
  categories: GalleryCategoryRecord[],
  images: GalleryImageRecord[],
): PublicGalleryPayload {
  const shots = images.map(toShot);
  const chapters: PublicGalleryChapter[] = categories.map((cat) => ({
    slug: cat.slug,
    label: cat.label,
    description: cat.description,
  }));
  return {
    filters: ["All", ...categories.map((cat) => cat.label)],
    chapters,
    shots,
  };
}

/**
 * Home gallery band: filters + items from the same public catalog.
 */
export async function getHomeGallery(): Promise<{
  filters: readonly { id: string; label: string }[];
  items: GalleryItem[];
}> {
  const gallery = await getPublicGallery();
  const filters = gallery.filters.map((label) =>
    label === "All"
      ? { id: "all", label: "All" }
      : {
          id:
            gallery.chapters.find((ch) => ch.label === label)?.slug ||
            label.toLowerCase().replace(/\s+/g, "-"),
          label,
        },
  );

  const items: GalleryItem[] = gallery.shots.map((shot) => ({
    id: shot.id,
    filter: shot.categorySlug,
    label: shot.caption,
    alt: shot.alt,
    image: shot.src,
  }));

  return { filters, items };
}
