/**
 * @fileoverview Shared public gallery shapes (safe for client components).
 * @module features/gallery/lib/gallery-public-types
 */

/** Public filter label; `All` is synthetic. */
export type PublicGalleryFilter = string;

/** One public gallery photo. */
export type PublicGalleryShot = {
  id: string;
  category: string;
  categorySlug: string;
  caption: string;
  alt: string;
  src: string;
};

/** Chapter used when filter is All. */
export type PublicGalleryChapter = {
  slug: string;
  label: string;
  description: string;
};

export type PublicGalleryPayload = {
  filters: PublicGalleryFilter[];
  chapters: PublicGalleryChapter[];
  shots: PublicGalleryShot[];
};
