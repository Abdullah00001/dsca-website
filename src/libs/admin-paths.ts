/**
 * @fileoverview Centralized unlisted admin panel route paths (kept out of sitemap and robots).
 * @module libs/admin-paths
 */

export const ADMIN_BASE_PATH = "/dsca-739482";
export const ADMIN_CERTIFICATES_PATH = `${ADMIN_BASE_PATH}/certificates`;
export const ADMIN_LEGAL_PATH = `${ADMIN_BASE_PATH}/legal`;
/** Site announcement bar above the public navbar. */
export const ADMIN_ANNOUNCEMENT_PATH = `${ADMIN_BASE_PATH}/announcement`;
/** Site offer popup modal. */
export const ADMIN_OFFER_PATH = `${ADMIN_BASE_PATH}/offer`;
/** Blog posts list (admin). */
export const ADMIN_BLOG_PATH = `${ADMIN_BASE_PATH}/blogs`;
/** Create a new blog post. */
export const ADMIN_BLOG_CREATE_PATH = `${ADMIN_BLOG_PATH}/create`;
export const ADMIN_BLOG_CATEGORIES_PATH = `${ADMIN_BLOG_PATH}/categories`;
/** Trainers roster (admin). */
export const ADMIN_TRAINERS_PATH = `${ADMIN_BASE_PATH}/trainers`;
export const ADMIN_TRAINERS_CREATE_PATH = `${ADMIN_TRAINERS_PATH}/create`;
/** Gallery categories (admin). */
export const ADMIN_GALLERY_PATH = `${ADMIN_BASE_PATH}/gallery`;
export const ADMIN_GALLERY_CREATE_PATH = `${ADMIN_GALLERY_PATH}/create`;

export function adminBlogEditPath(id: number | string) {
  return `${ADMIN_BLOG_PATH}/${id}/edit`;
}

export function adminTrainerEditPath(id: number | string) {
  return `${ADMIN_TRAINERS_PATH}/${id}/edit`;
}

export function adminGalleryEditPath(id: number | string) {
  return `${ADMIN_GALLERY_PATH}/${id}/edit`;
}

export function adminGalleryImagesPath(id: number | string) {
  return `${ADMIN_GALLERY_PATH}/${id}`;
}

