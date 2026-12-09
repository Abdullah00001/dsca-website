/**
 * @fileoverview Gallery repository (Neon on preview/prod, SQLite locally).
 * @module libs/db/gallery
 */

import "server-only";

import {
  execSqliteDdl,
  getDbDriver,
  isDbConfigured,
  nowIso,
  sql,
} from "@/libs/db/client";

export interface GalleryCategoryRecord {
  id: number;
  slug: string;
  label: string;
  description: string;
  sortOrder: number;
  imageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryImageRecord {
  id: number;
  categoryId: number;
  categorySlug: string;
  categoryLabel: string;
  src: string;
  alt: string;
  caption: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryCategoryWriteInput {
  slug: string;
  label: string;
  description?: string;
  sortOrder?: number;
}

export interface GalleryImageWriteInput {
  categoryId: number;
  src: string;
  alt?: string;
  caption?: string;
  sortOrder?: number;
}

export interface GalleryImagePatchInput {
  alt?: string;
  caption?: string;
  sortOrder?: number;
}

export class DuplicateGallerySlugError extends Error {
  constructor(slug: string) {
    super(`Gallery category slug "${slug}" already exists.`);
    this.name = "DuplicateGallerySlugError";
  }
}

export class GalleryCategoryInUseError extends Error {
  constructor(slug: string) {
    super(`Category "${slug}" still has images. Delete them first.`);
    this.name = "GalleryCategoryInUseError";
  }
}

export class GalleryCategoryNotFoundError extends Error {
  constructor(id: number) {
    super(`Gallery category ${id} was not found.`);
    this.name = "GalleryCategoryNotFoundError";
  }
}

type CategoryRow = {
  id: number;
  slug: string;
  label: string;
  description: string;
  sort_order: number;
  image_count?: number | string;
  created_at: string;
  updated_at: string;
};

type ImageRow = {
  id: number;
  category_id: number;
  category_slug: string;
  category_label: string;
  src: string;
  alt: string;
  caption: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

let schemaReady = false;

function asText(value: unknown): string {
  if (value == null) return "";
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function mapCategory(row: CategoryRow): GalleryCategoryRecord {
  return {
    id: Number(row.id),
    slug: row.slug,
    label: row.label,
    description: row.description ?? "",
    sortOrder: Number(row.sort_order ?? 0),
    imageCount: Number(row.image_count ?? 0),
    createdAt: asText(row.created_at),
    updatedAt: asText(row.updated_at),
  };
}

function mapImage(row: ImageRow): GalleryImageRecord {
  return {
    id: Number(row.id),
    categoryId: Number(row.category_id),
    categorySlug: row.category_slug,
    categoryLabel: row.category_label,
    src: row.src ?? "",
    alt: row.alt ?? "",
    caption: row.caption ?? "",
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: asText(row.created_at),
    updatedAt: asText(row.updated_at),
  };
}

async function ensureSchema(): Promise<void> {
  if (schemaReady) return;

  if (getDbDriver() === "neon") {
    await sql`
      CREATE TABLE IF NOT EXISTS gallery_categories (
        id SERIAL PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        label TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS gallery_images (
        id SERIAL PRIMARY KEY,
        category_id INTEGER NOT NULL REFERENCES gallery_categories(id) ON DELETE RESTRICT,
        src TEXT NOT NULL,
        alt TEXT NOT NULL DEFAULT '',
        caption TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS idx_gallery_images_category_sort
      ON gallery_images (category_id, sort_order, id)
    `;
  } else {
    execSqliteDdl(`
      CREATE TABLE IF NOT EXISTS gallery_categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        label TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS gallery_images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_id INTEGER NOT NULL REFERENCES gallery_categories(id) ON DELETE RESTRICT,
        src TEXT NOT NULL,
        alt TEXT NOT NULL DEFAULT '',
        caption TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE INDEX IF NOT EXISTS idx_gallery_images_category_sort
        ON gallery_images (category_id, sort_order, id);
    `);
  }

  schemaReady = true;
}

/**
 * True when a gallery backend is available.
 */
export function isGalleryDbConfigured(): boolean {
  return isDbConfigured();
}

/**
 * Lists categories with image counts (admin + public filters).
 */
export async function listGalleryCategories(): Promise<GalleryCategoryRecord[]> {
  await ensureSchema();
  const rows = await sql<CategoryRow>`
    SELECT c.id, c.slug, c.label, c.description, c.sort_order,
           c.created_at, c.updated_at,
           COUNT(i.id) AS image_count
    FROM gallery_categories c
    LEFT JOIN gallery_images i ON i.category_id = c.id
    GROUP BY c.id, c.slug, c.label, c.description, c.sort_order,
             c.created_at, c.updated_at
    ORDER BY c.sort_order ASC, c.label ASC
  `;
  return rows.map(mapCategory);
}

/**
 * Categories that have at least one image (public filters).
 */
export async function listPublicGalleryCategories(): Promise<
  GalleryCategoryRecord[]
> {
  const all = await listGalleryCategories();
  return all.filter((item) => item.imageCount > 0);
}

/**
 * Fetches one category by id (with image count).
 */
export async function getGalleryCategoryById(
  id: number,
): Promise<GalleryCategoryRecord | null> {
  await ensureSchema();
  const rows = await sql<CategoryRow>`
    SELECT c.id, c.slug, c.label, c.description, c.sort_order,
           c.created_at, c.updated_at,
           COUNT(i.id) AS image_count
    FROM gallery_categories c
    LEFT JOIN gallery_images i ON i.category_id = c.id
    WHERE c.id = ${id}
    GROUP BY c.id, c.slug, c.label, c.description, c.sort_order,
             c.created_at, c.updated_at
    LIMIT 1
  `;
  return rows[0] ? mapCategory(rows[0]) : null;
}

/**
 * Creates a gallery category.
 */
export async function createGalleryCategory(
  input: GalleryCategoryWriteInput,
): Promise<GalleryCategoryRecord> {
  await ensureSchema();
  const slug = input.slug.trim().toLowerCase();
  const label = input.label.trim();
  const description = (input.description ?? "").trim();
  const sortOrder = Number.isFinite(input.sortOrder)
    ? Number(input.sortOrder)
    : 0;

  const existing = await sql<{ id: number }>`
    SELECT id FROM gallery_categories WHERE slug = ${slug} LIMIT 1
  `;
  if (existing.length > 0) {
    throw new DuplicateGallerySlugError(slug);
  }

  const rows = await sql<CategoryRow>`
    INSERT INTO gallery_categories (slug, label, description, sort_order)
    VALUES (${slug}, ${label}, ${description}, ${sortOrder})
    RETURNING id, slug, label, description, sort_order, created_at, updated_at
  `;

  return mapCategory({ ...rows[0], image_count: 0 });
}

/**
 * Updates a gallery category by id.
 */
export async function updateGalleryCategory(
  id: number,
  input: GalleryCategoryWriteInput,
): Promise<GalleryCategoryRecord | null> {
  await ensureSchema();

  const current = await sql<{ id: number }>`
    SELECT id FROM gallery_categories WHERE id = ${id} LIMIT 1
  `;
  if (current.length === 0) return null;

  const slug = input.slug.trim().toLowerCase();
  const label = input.label.trim();
  const description = (input.description ?? "").trim();
  const sortOrder = Number.isFinite(input.sortOrder)
    ? Number(input.sortOrder)
    : 0;

  const duplicate = await sql<{ id: number }>`
    SELECT id FROM gallery_categories WHERE slug = ${slug} AND id != ${id} LIMIT 1
  `;
  if (duplicate.length > 0) {
    throw new DuplicateGallerySlugError(slug);
  }

  const updatedAt = nowIso();
  await sql`
    UPDATE gallery_categories
    SET slug = ${slug},
        label = ${label},
        description = ${description},
        sort_order = ${sortOrder},
        updated_at = ${updatedAt}
    WHERE id = ${id}
  `;

  return getGalleryCategoryById(id);
}

/**
 * Deletes a category when it has no images.
 */
export async function deleteGalleryCategory(id: number): Promise<boolean> {
  await ensureSchema();

  const category = await getGalleryCategoryById(id);
  if (!category) return false;

  if (category.imageCount > 0) {
    throw new GalleryCategoryInUseError(category.slug);
  }

  const rows = await sql<{ id: number }>`
    DELETE FROM gallery_categories WHERE id = ${id} RETURNING id
  `;
  return rows.length > 0;
}

/**
 * Lists images, optionally filtered by category.
 */
export async function listGalleryImages(
  categoryId?: number,
): Promise<GalleryImageRecord[]> {
  await ensureSchema();

  if (typeof categoryId === "number" && Number.isFinite(categoryId)) {
    const rows = await sql<ImageRow>`
      SELECT i.id, i.category_id, c.slug AS category_slug, c.label AS category_label,
             i.src, i.alt, i.caption, i.sort_order, i.created_at, i.updated_at
      FROM gallery_images i
      INNER JOIN gallery_categories c ON c.id = i.category_id
      WHERE i.category_id = ${categoryId}
      ORDER BY i.sort_order ASC, i.id ASC
    `;
    return rows.map(mapImage);
  }

  const rows = await sql<ImageRow>`
    SELECT i.id, i.category_id, c.slug AS category_slug, c.label AS category_label,
           i.src, i.alt, i.caption, i.sort_order, i.created_at, i.updated_at
    FROM gallery_images i
    INNER JOIN gallery_categories c ON c.id = i.category_id
    ORDER BY c.sort_order ASC, c.label ASC, i.sort_order ASC, i.id ASC
  `;
  return rows.map(mapImage);
}

/**
 * Fetches one image by id.
 */
export async function getGalleryImageById(
  id: number,
): Promise<GalleryImageRecord | null> {
  await ensureSchema();
  const rows = await sql<ImageRow>`
    SELECT i.id, i.category_id, c.slug AS category_slug, c.label AS category_label,
           i.src, i.alt, i.caption, i.sort_order, i.created_at, i.updated_at
    FROM gallery_images i
    INNER JOIN gallery_categories c ON c.id = i.category_id
    WHERE i.id = ${id}
    LIMIT 1
  `;
  return rows[0] ? mapImage(rows[0]) : null;
}

/**
 * Creates one gallery image row.
 */
export async function createGalleryImage(
  input: GalleryImageWriteInput,
): Promise<GalleryImageRecord> {
  await ensureSchema();

  const category = await getGalleryCategoryById(input.categoryId);
  if (!category) {
    throw new GalleryCategoryNotFoundError(input.categoryId);
  }

  const src = input.src.trim();
  const alt = (input.alt ?? "").trim();
  const caption = (input.caption ?? "").trim();
  let sortOrder = input.sortOrder;
  if (!Number.isFinite(sortOrder)) {
    const maxRows = await sql<{ max: number | null }>`
      SELECT MAX(sort_order) AS max FROM gallery_images
      WHERE category_id = ${input.categoryId}
    `;
    sortOrder = Number(maxRows[0]?.max ?? -1) + 1;
  }

  const rows = await sql<ImageRow>`
    INSERT INTO gallery_images (category_id, src, alt, caption, sort_order)
    VALUES (
      ${input.categoryId}, ${src}, ${alt}, ${caption}, ${Number(sortOrder)}
    )
    RETURNING id, category_id, src, alt, caption, sort_order, created_at, updated_at
  `;

  const row = rows[0];
  return mapImage({
    ...row,
    category_slug: category.slug,
    category_label: category.label,
  });
}

/**
 * Patches caption/alt/sort for one image.
 */
export async function updateGalleryImage(
  id: number,
  input: GalleryImagePatchInput,
): Promise<GalleryImageRecord | null> {
  await ensureSchema();
  const current = await getGalleryImageById(id);
  if (!current) return null;

  const alt =
    input.alt !== undefined ? input.alt.trim() : current.alt;
  const caption =
    input.caption !== undefined ? input.caption.trim() : current.caption;
  const sortOrder =
    input.sortOrder !== undefined && Number.isFinite(input.sortOrder)
      ? Number(input.sortOrder)
      : current.sortOrder;
  const updatedAt = nowIso();

  await sql`
    UPDATE gallery_images
    SET alt = ${alt},
        caption = ${caption},
        sort_order = ${sortOrder},
        updated_at = ${updatedAt}
    WHERE id = ${id}
  `;

  return getGalleryImageById(id);
}

/**
 * Deletes one image row. Caller should remove Spaces object.
 */
export async function deleteGalleryImage(id: number): Promise<GalleryImageRecord | null> {
  await ensureSchema();
  const current = await getGalleryImageById(id);
  if (!current) return null;

  await sql`DELETE FROM gallery_images WHERE id = ${id}`;
  return current;
}
