/**
 * @fileoverview Blog repository (Neon on preview/prod, SQLite locally).
 * @module libs/db/blog
 */

import "server-only";

import { normalizeBadgeHex } from "@/features/blog/lib/badge-colors";
import {
  execSqliteDdl,
  getDbDriver,
  isDbConfigured,
  nowIso,
  sql,
} from "@/libs/db/client";

/** Badge color as `#rrggbb` (legacy gold/mint/peach/lilac names still accepted on write). */
export type BlogBadgeTone = string;
/** `published` = public listing; `draft` = admin only; `archived` = hidden from public, kept in admin. */
export type BlogPostStatus = "draft" | "published" | "archived";

export interface BlogCategoryRecord {
  id: number;
  slug: string;
  label: string;
  description: string;
  badgeTone: BlogBadgeTone;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPostRecord {
  id: number;
  slug: string;
  categoryId: number;
  categorySlug: string;
  categoryLabel: string;
  title: string;
  excerpt: string;
  body: string;
  isoDate: string;
  readTime: string;
  image: string;
  imageAlt: string;
  keywords: string;
  status: BlogPostStatus;
  featured: boolean;
  /** Stable trainer key (`trainers.trainer_key`) for Written by. */
  authorTrainerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlogCategoryWriteInput {
  slug: string;
  label: string;
  description?: string;
  badgeTone?: BlogBadgeTone;
  sortOrder?: number;
}

export interface BlogPostWriteInput {
  slug: string;
  categoryId: number;
  title: string;
  excerpt?: string;
  body?: string;
  isoDate?: string;
  readTime?: string;
  image?: string;
  imageAlt?: string;
  keywords?: string;
  status?: BlogPostStatus;
  featured?: boolean;
  authorTrainerId?: string;
}

export class DuplicateBlogSlugError extends Error {
  constructor(kind: "category" | "post", slug: string) {
    super(`Blog ${kind} slug "${slug}" already exists.`);
    this.name = "DuplicateBlogSlugError";
  }
}

export class BlogCategoryInUseError extends Error {
  constructor(slug: string) {
    super(`Category "${slug}" still has posts. Move or delete them first.`);
    this.name = "BlogCategoryInUseError";
  }
}

type CategoryRow = {
  id: number;
  slug: string;
  label: string;
  description: string;
  badge_tone: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

type PostRow = {
  id: number;
  slug: string;
  category_id: number;
  category_slug: string;
  category_label: string;
  title: string;
  excerpt: string;
  body: string;
  iso_date: string;
  read_time: string;
  image: string;
  image_alt: string;
  keywords: string;
  status: string;
  featured: number | boolean;
  author_trainer_id: string | null;
  created_at: string;
  updated_at: string;
};

let schemaReady = false;

function normalizeBadgeTone(value: string | undefined): BlogBadgeTone {
  return normalizeBadgeHex(value);
}

function normalizeStatus(value: string | undefined): BlogPostStatus {
  if (value === "published" || value === "archived") return value;
  return "draft";
}

function asText(value: unknown): string {
  if (value == null) return "";
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function mapCategory(row: CategoryRow): BlogCategoryRecord {
  return {
    id: Number(row.id),
    slug: row.slug,
    label: row.label,
    description: row.description ?? "",
    badgeTone: normalizeBadgeTone(row.badge_tone),
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: asText(row.created_at),
    updatedAt: asText(row.updated_at),
  };
}

function mapPost(row: PostRow): BlogPostRecord {
  return {
    id: Number(row.id),
    slug: row.slug,
    categoryId: Number(row.category_id),
    categorySlug: row.category_slug,
    categoryLabel: row.category_label,
    title: row.title,
    excerpt: row.excerpt ?? "",
    body: row.body ?? "",
    isoDate: row.iso_date ?? "",
    readTime: row.read_time ?? "",
    image: row.image ?? "",
    imageAlt: row.image_alt ?? "",
    keywords: row.keywords ?? "",
    status: normalizeStatus(row.status),
    featured: Boolean(row.featured),
    authorTrainerId: (row.author_trainer_id ?? "").trim() || "abdullah",
    createdAt: asText(row.created_at),
    updatedAt: asText(row.updated_at),
  };
}

async function ensureSchema(): Promise<void> {
  if (schemaReady) return;

  if (getDbDriver() === "neon") {
    await sql`
      CREATE TABLE IF NOT EXISTS blog_categories (
        id SERIAL PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        label TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        badge_tone TEXT NOT NULL DEFAULT 'gold',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS blog_posts (
        id SERIAL PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        category_id INTEGER NOT NULL REFERENCES blog_categories(id) ON DELETE RESTRICT,
        title TEXT NOT NULL,
        excerpt TEXT NOT NULL DEFAULT '',
        body TEXT NOT NULL DEFAULT '',
        iso_date TEXT NOT NULL DEFAULT '',
        read_time TEXT NOT NULL DEFAULT '5 min',
        image TEXT NOT NULL DEFAULT '',
        image_alt TEXT NOT NULL DEFAULT '',
        keywords TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'draft',
        featured BOOLEAN NOT NULL DEFAULT false,
        author_trainer_id TEXT NOT NULL DEFAULT 'abdullah',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS idx_blog_posts_status_date
      ON blog_posts (status, iso_date)
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS idx_blog_posts_category
      ON blog_posts (category_id)
    `;
    try {
      await sql`
        ALTER TABLE blog_posts
        ADD COLUMN IF NOT EXISTS author_trainer_id TEXT NOT NULL DEFAULT 'abdullah'
      `;
    } catch {
      // older Postgres without IF NOT EXISTS on ADD COLUMN
    }
  } else {
    execSqliteDdl(`
      CREATE TABLE IF NOT EXISTS blog_categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        label TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        badge_tone TEXT NOT NULL DEFAULT 'gold',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS blog_posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        category_id INTEGER NOT NULL REFERENCES blog_categories(id) ON DELETE RESTRICT,
        title TEXT NOT NULL,
        excerpt TEXT NOT NULL DEFAULT '',
        body TEXT NOT NULL DEFAULT '',
        iso_date TEXT NOT NULL DEFAULT '',
        read_time TEXT NOT NULL DEFAULT '5 min',
        image TEXT NOT NULL DEFAULT '',
        image_alt TEXT NOT NULL DEFAULT '',
        keywords TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'draft',
        featured INTEGER NOT NULL DEFAULT 0,
        author_trainer_id TEXT NOT NULL DEFAULT 'abdullah',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE INDEX IF NOT EXISTS idx_blog_posts_status_date
        ON blog_posts (status, iso_date);
      CREATE INDEX IF NOT EXISTS idx_blog_posts_category
        ON blog_posts (category_id);
    `);

    try {
      execSqliteDdl(
        `ALTER TABLE blog_posts ADD COLUMN author_trainer_id TEXT NOT NULL DEFAULT 'abdullah'`,
      );
    } catch {
      // column already exists
    }
  }

  // Categories are admin-managed — do not re-seed defaults (would undo deletes).

  schemaReady = true;
}

/**
 * Returns true when a blog database backend is available.
 */
export function isBlogDbConfigured(): boolean {
  return isDbConfigured();
}

/**
 * Lists all blog categories ordered for admin + public filters.
 */
export async function listBlogCategories(): Promise<BlogCategoryRecord[]> {
  await ensureSchema();
  const rows = await sql<CategoryRow>`
    SELECT id, slug, label, description, badge_tone, sort_order,
           created_at, updated_at
    FROM blog_categories
    ORDER BY sort_order ASC, label ASC
  `;
  return rows.map(mapCategory);
}

/**
 * Fetches one category by id.
 */
export async function getBlogCategoryById(
  id: number,
): Promise<BlogCategoryRecord | null> {
  await ensureSchema();
  const rows = await sql<CategoryRow>`
    SELECT id, slug, label, description, badge_tone, sort_order,
           created_at, updated_at
    FROM blog_categories WHERE id = ${id} LIMIT 1
  `;
  return rows[0] ? mapCategory(rows[0]) : null;
}

/**
 * Creates a blog category.
 */
export async function createBlogCategory(
  input: BlogCategoryWriteInput,
): Promise<BlogCategoryRecord> {
  await ensureSchema();
  const slug = input.slug.trim().toLowerCase();
  const label = input.label.trim();
  const description = (input.description ?? "").trim();
  const badgeTone = normalizeBadgeTone(input.badgeTone);
  const sortOrder = Number.isFinite(input.sortOrder) ? Number(input.sortOrder) : 0;

  const existing = await sql<{ id: number }>`
    SELECT id FROM blog_categories WHERE slug = ${slug} LIMIT 1
  `;
  if (existing.length > 0) {
    throw new DuplicateBlogSlugError("category", slug);
  }

  const rows = await sql<CategoryRow>`
    INSERT INTO blog_categories (slug, label, description, badge_tone, sort_order)
    VALUES (${slug}, ${label}, ${description}, ${badgeTone}, ${sortOrder})
    RETURNING id, slug, label, description, badge_tone, sort_order,
              created_at, updated_at
  `;

  return mapCategory(rows[0]);
}

/**
 * Updates a blog category by id.
 */
export async function updateBlogCategory(
  id: number,
  input: BlogCategoryWriteInput,
): Promise<BlogCategoryRecord | null> {
  await ensureSchema();

  const current = await sql<{ id: number }>`
    SELECT id FROM blog_categories WHERE id = ${id} LIMIT 1
  `;
  if (current.length === 0) return null;

  const slug = input.slug.trim().toLowerCase();
  const label = input.label.trim();
  const description = (input.description ?? "").trim();
  const badgeTone = normalizeBadgeTone(input.badgeTone);
  const sortOrder = Number.isFinite(input.sortOrder) ? Number(input.sortOrder) : 0;

  const duplicate = await sql<{ id: number }>`
    SELECT id FROM blog_categories WHERE slug = ${slug} AND id != ${id} LIMIT 1
  `;
  if (duplicate.length > 0) {
    throw new DuplicateBlogSlugError("category", slug);
  }

  const updatedAt = nowIso();
  const rows = await sql<CategoryRow>`
    UPDATE blog_categories
    SET slug = ${slug},
        label = ${label},
        description = ${description},
        badge_tone = ${badgeTone},
        sort_order = ${sortOrder},
        updated_at = ${updatedAt}
    WHERE id = ${id}
    RETURNING id, slug, label, description, badge_tone, sort_order,
              created_at, updated_at
  `;

  return rows[0] ? mapCategory(rows[0]) : null;
}

/**
 * Deletes a category when it has no posts.
 */
export async function deleteBlogCategory(id: number): Promise<boolean> {
  await ensureSchema();

  const category = await getBlogCategoryById(id);
  if (!category) return false;

  const usage = await sql<{ count: number }>`
    SELECT COUNT(*) AS count FROM blog_posts WHERE category_id = ${id}
  `;
  if (Number(usage[0]?.count ?? 0) > 0) {
    throw new BlogCategoryInUseError(category.slug);
  }

  const rows = await sql<{ id: number }>`
    DELETE FROM blog_categories WHERE id = ${id} RETURNING id
  `;
  return rows.length > 0;
}

/**
 * Lists blog posts for admin (optional status + search).
 */
export async function listBlogPosts({
  query = "",
  status,
  page = 1,
  limit = 25,
}: {
  query?: string;
  status?: BlogPostStatus | "all";
  page?: number;
  limit?: number;
} = {}): Promise<{
  items: BlogPostRecord[];
  total: number;
  page: number;
  limit: number;
}> {
  await ensureSchema();
  const safeLimit = Math.min(Math.max(limit, 1), 100);
  const safePage = Math.max(page, 1);
  const offset = (safePage - 1) * safeLimit;
  const cleanQuery = query.trim();
  const statusFilter =
    status === "draft" || status === "published" || status === "archived"
      ? status
      : null;
  const like = cleanQuery ? `%${cleanQuery.toLowerCase()}%` : "";

  if (cleanQuery && statusFilter) {
    const countRows = await sql<{ count: number }>`
      SELECT COUNT(*) AS count
      FROM blog_posts p
      JOIN blog_categories c ON c.id = p.category_id
      WHERE p.status = ${statusFilter}
        AND (
          lower(p.title) LIKE ${like}
          OR lower(p.slug) LIKE ${like}
          OR lower(p.excerpt) LIKE ${like}
          OR lower(c.label) LIKE ${like}
        )
    `;
    const rows = await sql<PostRow>`
      SELECT p.id, p.slug, p.category_id, c.slug AS category_slug, c.label AS category_label,
             p.title, p.excerpt, p.body, p.iso_date, p.read_time, p.image, p.image_alt,
             p.keywords, p.status, p.featured, p.author_trainer_id,
             p.created_at, p.updated_at
      FROM blog_posts p
      JOIN blog_categories c ON c.id = p.category_id
      WHERE p.status = ${statusFilter}
        AND (
          lower(p.title) LIKE ${like}
          OR lower(p.slug) LIKE ${like}
          OR lower(p.excerpt) LIKE ${like}
          OR lower(c.label) LIKE ${like}
        )
      ORDER BY p.iso_date DESC, p.id DESC
      LIMIT ${safeLimit} OFFSET ${offset}
    `;
    return {
      items: rows.map(mapPost),
      total: Number(countRows[0]?.count ?? 0),
      page: safePage,
      limit: safeLimit,
    };
  }

  if (cleanQuery) {
    const countRows = await sql<{ count: number }>`
      SELECT COUNT(*) AS count
      FROM blog_posts p
      JOIN blog_categories c ON c.id = p.category_id
      WHERE lower(p.title) LIKE ${like}
         OR lower(p.slug) LIKE ${like}
         OR lower(p.excerpt) LIKE ${like}
         OR lower(c.label) LIKE ${like}
    `;
    const rows = await sql<PostRow>`
      SELECT p.id, p.slug, p.category_id, c.slug AS category_slug, c.label AS category_label,
             p.title, p.excerpt, p.body, p.iso_date, p.read_time, p.image, p.image_alt,
             p.keywords, p.status, p.featured, p.author_trainer_id,
             p.created_at, p.updated_at
      FROM blog_posts p
      JOIN blog_categories c ON c.id = p.category_id
      WHERE lower(p.title) LIKE ${like}
         OR lower(p.slug) LIKE ${like}
         OR lower(p.excerpt) LIKE ${like}
         OR lower(c.label) LIKE ${like}
      ORDER BY p.iso_date DESC, p.id DESC
      LIMIT ${safeLimit} OFFSET ${offset}
    `;
    return {
      items: rows.map(mapPost),
      total: Number(countRows[0]?.count ?? 0),
      page: safePage,
      limit: safeLimit,
    };
  }

  if (statusFilter) {
    const countRows = await sql<{ count: number }>`
      SELECT COUNT(*) AS count FROM blog_posts WHERE status = ${statusFilter}
    `;
    const rows = await sql<PostRow>`
      SELECT p.id, p.slug, p.category_id, c.slug AS category_slug, c.label AS category_label,
             p.title, p.excerpt, p.body, p.iso_date, p.read_time, p.image, p.image_alt,
             p.keywords, p.status, p.featured, p.author_trainer_id,
             p.created_at, p.updated_at
      FROM blog_posts p
      JOIN blog_categories c ON c.id = p.category_id
      WHERE p.status = ${statusFilter}
      ORDER BY p.iso_date DESC, p.id DESC
      LIMIT ${safeLimit} OFFSET ${offset}
    `;
    return {
      items: rows.map(mapPost),
      total: Number(countRows[0]?.count ?? 0),
      page: safePage,
      limit: safeLimit,
    };
  }

  const countRows = await sql<{ count: number }>`
    SELECT COUNT(*) AS count FROM blog_posts
  `;
  const rows = await sql<PostRow>`
    SELECT p.id, p.slug, p.category_id, c.slug AS category_slug, c.label AS category_label,
           p.title, p.excerpt, p.body, p.iso_date, p.read_time, p.image, p.image_alt,
           p.keywords, p.status, p.featured, p.author_trainer_id,
           p.created_at, p.updated_at
    FROM blog_posts p
    JOIN blog_categories c ON c.id = p.category_id
    ORDER BY p.iso_date DESC, p.id DESC
    LIMIT ${safeLimit} OFFSET ${offset}
  `;

  return {
    items: rows.map(mapPost),
    total: Number(countRows[0]?.count ?? 0),
    page: safePage,
    limit: safeLimit,
  };
}

/**
 * Published posts for the public site (no draft leakage).
 */
export async function listPublishedBlogPosts(): Promise<BlogPostRecord[]> {
  await ensureSchema();
  const rows = await sql<PostRow>`
    SELECT p.id, p.slug, p.category_id, c.slug AS category_slug, c.label AS category_label,
           p.title, p.excerpt, p.body, p.iso_date, p.read_time, p.image, p.image_alt,
           p.keywords, p.status, p.featured, p.author_trainer_id,
           p.created_at, p.updated_at
    FROM blog_posts p
    JOIN blog_categories c ON c.id = p.category_id
    WHERE p.status = 'published'
    ORDER BY p.iso_date DESC, p.id DESC
  `;
  return rows.map(mapPost);
}

/**
 * Fetches one post by id (admin).
 */
export async function getBlogPostById(
  id: number,
): Promise<BlogPostRecord | null> {
  await ensureSchema();
  const rows = await sql<PostRow>`
    SELECT p.id, p.slug, p.category_id, c.slug AS category_slug, c.label AS category_label,
           p.title, p.excerpt, p.body, p.iso_date, p.read_time, p.image, p.image_alt,
           p.keywords, p.status, p.featured, p.author_trainer_id,
           p.created_at, p.updated_at
    FROM blog_posts p
    JOIN blog_categories c ON c.id = p.category_id
    WHERE p.id = ${id}
    LIMIT 1
  `;
  return rows[0] ? mapPost(rows[0]) : null;
}

/**
 * Fetches a published post by slug for the public site.
 */
export async function getPublishedBlogPostBySlug(
  slug: string,
): Promise<BlogPostRecord | null> {
  const clean = decodeURIComponent(slug).trim();
  if (!clean) return null;

  await ensureSchema();
  const rows = await sql<PostRow>`
    SELECT p.id, p.slug, p.category_id, c.slug AS category_slug, c.label AS category_label,
           p.title, p.excerpt, p.body, p.iso_date, p.read_time, p.image, p.image_alt,
           p.keywords, p.status, p.featured, p.author_trainer_id,
           p.created_at, p.updated_at
    FROM blog_posts p
    JOIN blog_categories c ON c.id = p.category_id
    WHERE p.slug = ${clean} AND p.status = 'published'
    LIMIT 1
  `;
  return rows[0] ? mapPost(rows[0]) : null;
}

/**
 * Creates a blog post.
 */
export async function createBlogPost(
  input: BlogPostWriteInput,
): Promise<BlogPostRecord> {
  await ensureSchema();

  const category = await getBlogCategoryById(input.categoryId);
  if (!category) {
    throw new Error("Category not found.");
  }

  const slug = input.slug.trim().toLowerCase();
  const title = input.title.trim();
  const excerpt = (input.excerpt ?? "").trim();
  const body = (input.body ?? "").trim();
  const isoDate = (input.isoDate ?? "").trim();
  const readTime = (input.readTime ?? "5 min").trim() || "5 min";
  const image = (input.image ?? "").trim();
  const imageAlt = (input.imageAlt ?? "").trim() || title;
  const keywords = (input.keywords ?? "").trim();
  const status = normalizeStatus(input.status);
  const featured = Boolean(input.featured);
  const authorTrainerId =
    (input.authorTrainerId ?? "").trim() || "abdullah";

  const existing = await sql<{ id: number }>`
    SELECT id FROM blog_posts WHERE slug = ${slug} LIMIT 1
  `;
  if (existing.length > 0) {
    throw new DuplicateBlogSlugError("post", slug);
  }

  const rows = await sql<{ id: number }>`
    INSERT INTO blog_posts (
      slug, category_id, title, excerpt, body, iso_date, read_time,
      image, image_alt, keywords, status, featured, author_trainer_id
    )
    VALUES (
      ${slug}, ${category.id}, ${title}, ${excerpt}, ${body}, ${isoDate}, ${readTime},
      ${image}, ${imageAlt}, ${keywords}, ${status}, ${featured}, ${authorTrainerId}
    )
    RETURNING id
  `;

  const created = await getBlogPostById(Number(rows[0].id));
  if (!created) {
    throw new Error("Failed to load created blog post.");
  }
  return created;
}

/**
 * Updates a blog post by id.
 */
export async function updateBlogPost(
  id: number,
  input: BlogPostWriteInput,
): Promise<BlogPostRecord | null> {
  await ensureSchema();

  const current = await getBlogPostById(id);
  if (!current) return null;

  const category = await getBlogCategoryById(input.categoryId);
  if (!category) {
    throw new Error("Category not found.");
  }

  const slug = input.slug.trim().toLowerCase();
  const title = input.title.trim();
  const excerpt = (input.excerpt ?? "").trim();
  const body = (input.body ?? "").trim();
  const isoDate = (input.isoDate ?? "").trim();
  const readTime = (input.readTime ?? "5 min").trim() || "5 min";
  const image = (input.image ?? "").trim();
  const imageAlt = (input.imageAlt ?? "").trim() || title;
  const keywords = (input.keywords ?? "").trim();
  const status = normalizeStatus(input.status);
  const featured = Boolean(input.featured);
  const authorTrainerId =
    (input.authorTrainerId ?? "").trim() || "abdullah";

  const duplicate = await sql<{ id: number }>`
    SELECT id FROM blog_posts WHERE slug = ${slug} AND id != ${id} LIMIT 1
  `;
  if (duplicate.length > 0) {
    throw new DuplicateBlogSlugError("post", slug);
  }

  const updatedAt = nowIso();
  await sql`
    UPDATE blog_posts
    SET slug = ${slug},
        category_id = ${category.id},
        title = ${title},
        excerpt = ${excerpt},
        body = ${body},
        iso_date = ${isoDate},
        read_time = ${readTime},
        image = ${image},
        image_alt = ${imageAlt},
        keywords = ${keywords},
        status = ${status},
        featured = ${featured},
        author_trainer_id = ${authorTrainerId},
        updated_at = ${updatedAt}
    WHERE id = ${id}
  `;

  return getBlogPostById(id);
}

/**
 * Sets only the post status (archive / restore / publish without rewriting body).
 */
export async function updateBlogPostStatus(
  id: number,
  status: BlogPostStatus,
): Promise<BlogPostRecord | null> {
  await ensureSchema();
  const current = await getBlogPostById(id);
  if (!current) return null;

  const nextStatus = normalizeStatus(status);
  const updatedAt = nowIso();
  await sql`
    UPDATE blog_posts
    SET status = ${nextStatus},
        updated_at = ${updatedAt}
    WHERE id = ${id}
  `;
  return getBlogPostById(id);
}

/**
 * Permanently deletes a blog post by id.
 */
export async function deleteBlogPost(id: number): Promise<boolean> {
  await ensureSchema();
  const rows = await sql<{ id: number }>`
    DELETE FROM blog_posts WHERE id = ${id} RETURNING id
  `;
  return rows.length > 0;
}

/**
 * Count of all posts (admin home badge).
 */
export async function getBlogPostCount(): Promise<number> {
  await ensureSchema();
  const rows = await sql<{ count: number }>`
    SELECT COUNT(*) AS count FROM blog_posts
  `;
  return Number(rows[0]?.count ?? 0);
}
