/**
 * @fileoverview Trainer repository (Neon on preview/prod, SQLite locally).
 * @module libs/db/trainers
 */

import "server-only";

import type { TrainerDetail } from "@/features/trainers/types/trainer-detail";
import {
  execSqliteDdl,
  getDbDriver,
  isDbConfigured,
  nowIso,
  sql,
} from "@/libs/db/client";
import { buildTrainerSeedRows } from "@/libs/db/trainer-seed";

export type TrainerStatus = "draft" | "published" | "archived";

export interface TrainerRecord {
  id: number;
  /** Stable key used by blog `author_trainer_id` (e.g. `abdullah`). */
  trainerKey: string;
  slug: string;
  name: string;
  role: string;
  bio: string;
  focus: string[];
  tone: string;
  image: string;
  imageAlt: string;
  sortOrder: number;
  status: TrainerStatus;
  profile: TrainerDetail | null;
  createdAt: string;
  updatedAt: string;
}

export interface TrainerWriteInput {
  trainerKey: string;
  slug: string;
  name: string;
  role: string;
  bio?: string;
  focus?: string[];
  tone?: string;
  image?: string;
  imageAlt?: string;
  sortOrder?: number;
  status?: TrainerStatus;
  profile?: TrainerDetail | null;
}

export class DuplicateTrainerError extends Error {
  constructor(field: "key" | "slug", value: string) {
    super(`Trainer ${field} "${value}" already exists.`);
    this.name = "DuplicateTrainerError";
  }
}

type TrainerRow = {
  id: number;
  trainer_key: string;
  slug: string;
  name: string;
  role: string;
  bio: string;
  focus_json: string;
  tone: string;
  image: string;
  image_alt: string;
  sort_order: number;
  status: string;
  profile_json: string | null;
  created_at: string;
  updated_at: string;
};

let schemaReady = false;
let seedPromise: Promise<void> | null = null;

function normalizeStatus(value: string | undefined): TrainerStatus {
  if (value === "published" || value === "archived") return value;
  return "draft";
}

function asText(value: unknown): string {
  if (value == null) return "";
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function parseFocus(raw: string | null | undefined): string[] {
  if (!raw?.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => String(item).trim()).filter(Boolean);
  } catch {
    return raw
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
  }
}

function parseProfile(raw: string | null | undefined): TrainerDetail | null {
  if (!raw?.trim()) return null;
  try {
    return JSON.parse(raw) as TrainerDetail;
  } catch {
    return null;
  }
}

function mapRow(row: TrainerRow): TrainerRecord {
  return {
    id: Number(row.id),
    trainerKey: row.trainer_key,
    slug: row.slug,
    name: row.name,
    role: row.role,
    bio: row.bio ?? "",
    focus: parseFocus(row.focus_json),
    tone: row.tone || "c1",
    image: row.image ?? "",
    imageAlt: row.image_alt ?? "",
    sortOrder: Number(row.sort_order ?? 0),
    status: normalizeStatus(row.status),
    profile: parseProfile(row.profile_json),
    createdAt: asText(row.created_at),
    updatedAt: asText(row.updated_at),
  };
}

async function ensureSchema(): Promise<void> {
  if (schemaReady) return;

  if (getDbDriver() === "neon") {
    await sql`
      CREATE TABLE IF NOT EXISTS trainers (
        id SERIAL PRIMARY KEY,
        trainer_key TEXT NOT NULL UNIQUE,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT '',
        bio TEXT NOT NULL DEFAULT '',
        focus_json TEXT NOT NULL DEFAULT '[]',
        tone TEXT NOT NULL DEFAULT 'c1',
        image TEXT NOT NULL DEFAULT '',
        image_alt TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'draft',
        profile_json TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS idx_trainers_status_sort
      ON trainers (status, sort_order, name)
    `;
  } else {
    execSqliteDdl(`
      CREATE TABLE IF NOT EXISTS trainers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        trainer_key TEXT NOT NULL UNIQUE,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT '',
        bio TEXT NOT NULL DEFAULT '',
        focus_json TEXT NOT NULL DEFAULT '[]',
        tone TEXT NOT NULL DEFAULT 'c1',
        image TEXT NOT NULL DEFAULT '',
        image_alt TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'draft',
        profile_json TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_trainers_status_sort
        ON trainers (status, sort_order, name);
    `);
  }

  schemaReady = true;
  await seedIfEmpty();
}

async function seedIfEmpty(): Promise<void> {
  if (seedPromise) {
    await seedPromise;
    return;
  }

  seedPromise = (async () => {
    for (const row of buildTrainerSeedRows()) {
      const focusJson = JSON.stringify(row.focus);
      const profileJson = JSON.stringify(row.profile);
      const existing = await sql<TrainerRow>`
        SELECT id, trainer_key, slug, name, role, bio, focus_json, tone, image, image_alt,
               sort_order, status, profile_json, created_at, updated_at
        FROM trainers
        WHERE trainer_key = ${row.trainerKey}
        LIMIT 1
      `;
      const current = existing[0] ? mapRow(existing[0]) : null;
      if (!current) {
        await sql`
          INSERT INTO trainers (
            trainer_key, slug, name, role, bio, focus_json, tone, image, image_alt,
            sort_order, status, profile_json
          )
          VALUES (
            ${row.trainerKey}, ${row.slug}, ${row.name}, ${row.role}, ${row.bio},
            ${focusJson}, ${row.tone}, ${row.image}, ${row.imageAlt},
            ${row.sortOrder}, ${row.status}, ${profileJson}
          )
        `;
        continue;
      }

      // Refresh when missing body, or when body is still the short intro-only migrate.
      const currentBody = current.profile?.bodyMarkdown?.trim() || "";
      const seedBody = row.profile.bodyMarkdown?.trim() || "";
      const needsRefresh =
        !currentBody ||
        (seedBody.length > 0 && currentBody.length < seedBody.length * 0.75);
      if (!needsRefresh) continue;

      const stamp = nowIso();
      await sql`
        UPDATE trainers SET
          slug = ${row.slug},
          name = ${row.name},
          role = ${row.role},
          bio = ${row.bio},
          focus_json = ${focusJson},
          tone = ${row.tone},
          image = ${row.image || current.image},
          image_alt = ${row.imageAlt},
          sort_order = ${row.sortOrder},
          status = ${row.status},
          profile_json = ${profileJson},
          updated_at = ${stamp}
        WHERE trainer_key = ${row.trainerKey}
      `;
    }
  })().catch((err) => {
    seedPromise = null;
    throw err;
  });

  await seedPromise;
}

/**
 * True when a trainers backend is available.
 */
export function isTrainersDbConfigured(): boolean {
  return isDbConfigured();
}

/**
 * Admin list with optional search + status filter.
 */
export async function listTrainers({
  query = "",
  status,
  page = 1,
  limit = 25,
}: {
  query?: string;
  status?: TrainerStatus | "all";
  page?: number;
  limit?: number;
} = {}): Promise<{
  items: TrainerRecord[];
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
      SELECT COUNT(*) AS count FROM trainers
      WHERE status = ${statusFilter}
        AND (
          lower(name) LIKE ${like}
          OR lower(slug) LIKE ${like}
          OR lower(trainer_key) LIKE ${like}
          OR lower(role) LIKE ${like}
        )
    `;
    const items = await sql<TrainerRow>`
      SELECT id, trainer_key, slug, name, role, bio, focus_json, tone, image, image_alt,
             sort_order, status, profile_json, created_at, updated_at
      FROM trainers
      WHERE status = ${statusFilter}
        AND (
          lower(name) LIKE ${like}
          OR lower(slug) LIKE ${like}
          OR lower(trainer_key) LIKE ${like}
          OR lower(role) LIKE ${like}
        )
      ORDER BY sort_order ASC, name ASC
      LIMIT ${safeLimit} OFFSET ${offset}
    `;
    return {
      items: items.map(mapRow),
      total: Number(countRows[0]?.count ?? 0),
      page: safePage,
      limit: safeLimit,
    };
  }

  if (cleanQuery) {
    const countRows = await sql<{ count: number }>`
      SELECT COUNT(*) AS count FROM trainers
      WHERE lower(name) LIKE ${like}
         OR lower(slug) LIKE ${like}
         OR lower(trainer_key) LIKE ${like}
         OR lower(role) LIKE ${like}
    `;
    const items = await sql<TrainerRow>`
      SELECT id, trainer_key, slug, name, role, bio, focus_json, tone, image, image_alt,
             sort_order, status, profile_json, created_at, updated_at
      FROM trainers
      WHERE lower(name) LIKE ${like}
         OR lower(slug) LIKE ${like}
         OR lower(trainer_key) LIKE ${like}
         OR lower(role) LIKE ${like}
      ORDER BY sort_order ASC, name ASC
      LIMIT ${safeLimit} OFFSET ${offset}
    `;
    return {
      items: items.map(mapRow),
      total: Number(countRows[0]?.count ?? 0),
      page: safePage,
      limit: safeLimit,
    };
  }

  if (statusFilter) {
    const countRows = await sql<{ count: number }>`
      SELECT COUNT(*) AS count FROM trainers WHERE status = ${statusFilter}
    `;
    const items = await sql<TrainerRow>`
      SELECT id, trainer_key, slug, name, role, bio, focus_json, tone, image, image_alt,
             sort_order, status, profile_json, created_at, updated_at
      FROM trainers
      WHERE status = ${statusFilter}
      ORDER BY sort_order ASC, name ASC
      LIMIT ${safeLimit} OFFSET ${offset}
    `;
    return {
      items: items.map(mapRow),
      total: Number(countRows[0]?.count ?? 0),
      page: safePage,
      limit: safeLimit,
    };
  }

  const countRows = await sql<{ count: number }>`
    SELECT COUNT(*) AS count FROM trainers
  `;
  const items = await sql<TrainerRow>`
    SELECT id, trainer_key, slug, name, role, bio, focus_json, tone, image, image_alt,
           sort_order, status, profile_json, created_at, updated_at
    FROM trainers
    ORDER BY sort_order ASC, name ASC
    LIMIT ${safeLimit} OFFSET ${offset}
  `;
  return {
    items: items.map(mapRow),
    total: Number(countRows[0]?.count ?? 0),
    page: safePage,
    limit: safeLimit,
  };
}

/**
 * Published trainers for public surfaces (sorted).
 */
export async function listPublishedTrainers(): Promise<TrainerRecord[]> {
  await ensureSchema();
  const rows = await sql<TrainerRow>`
    SELECT id, trainer_key, slug, name, role, bio, focus_json, tone, image, image_alt,
           sort_order, status, profile_json, created_at, updated_at
    FROM trainers
    WHERE status = 'published'
    ORDER BY sort_order ASC, name ASC
  `;
  return rows.map(mapRow);
}

/**
 * Fetches one trainer by numeric id.
 */
export async function getTrainerById(
  id: number,
): Promise<TrainerRecord | null> {
  await ensureSchema();
  const rows = await sql<TrainerRow>`
    SELECT id, trainer_key, slug, name, role, bio, focus_json, tone, image, image_alt,
           sort_order, status, profile_json, created_at, updated_at
    FROM trainers WHERE id = ${id} LIMIT 1
  `;
  return rows[0] ? mapRow(rows[0]) : null;
}

/**
 * Published trainer by public slug.
 */
export async function getPublishedTrainerBySlug(
  slug: string,
): Promise<TrainerRecord | null> {
  const clean = decodeURIComponent(slug).trim();
  if (!clean) return null;
  await ensureSchema();
  const rows = await sql<TrainerRow>`
    SELECT id, trainer_key, slug, name, role, bio, focus_json, tone, image, image_alt,
           sort_order, status, profile_json, created_at, updated_at
    FROM trainers
    WHERE slug = ${clean} AND status = 'published'
    LIMIT 1
  `;
  return rows[0] ? mapRow(rows[0]) : null;
}

/**
 * Lookup by stable trainer key (blog author id), any status.
 */
export async function getTrainerByKey(
  trainerKey: string,
): Promise<TrainerRecord | null> {
  const clean = trainerKey.trim();
  if (!clean) return null;
  await ensureSchema();
  const rows = await sql<TrainerRow>`
    SELECT id, trainer_key, slug, name, role, bio, focus_json, tone, image, image_alt,
           sort_order, status, profile_json, created_at, updated_at
    FROM trainers
    WHERE trainer_key = ${clean}
    LIMIT 1
  `;
  return rows[0] ? mapRow(rows[0]) : null;
}

/**
 * Total trainers (admin dashboard).
 */
export async function getTrainerCount(): Promise<number> {
  await ensureSchema();
  const rows = await sql<{ count: number }>`
    SELECT COUNT(*) AS count FROM trainers
  `;
  return Number(rows[0]?.count ?? 0);
}

/**
 * Creates a trainer.
 */
export async function createTrainer(
  input: TrainerWriteInput,
): Promise<TrainerRecord> {
  await ensureSchema();
  const trainerKey = input.trainerKey.trim().toLowerCase();
  const slug = input.slug.trim().toLowerCase();
  const name = input.name.trim();
  const role = input.role.trim();
  const bio = (input.bio ?? "").trim();
  const focus = (input.focus ?? []).map((f) => f.trim()).filter(Boolean);
  const tone = (input.tone ?? "c1").trim() || "c1";
  const image = (input.image ?? "").trim();
  const imageAlt = (input.imageAlt ?? "").trim() || name;
  const sortOrder = Number.isFinite(input.sortOrder) ? Number(input.sortOrder) : 0;
  const status = normalizeStatus(input.status);
  const profileJson = input.profile ? JSON.stringify(input.profile) : null;
  const focusJson = JSON.stringify(focus);

  if (!trainerKey) throw new Error("Trainer key is required.");
  if (!slug) throw new Error("Slug is required.");
  if (!name) throw new Error("Name is required.");

  const keyDup = await sql<{ id: number }>`
    SELECT id FROM trainers WHERE trainer_key = ${trainerKey} LIMIT 1
  `;
  if (keyDup.length > 0) throw new DuplicateTrainerError("key", trainerKey);

  const slugDup = await sql<{ id: number }>`
    SELECT id FROM trainers WHERE slug = ${slug} LIMIT 1
  `;
  if (slugDup.length > 0) throw new DuplicateTrainerError("slug", slug);

  const rows = await sql<{ id: number }>`
    INSERT INTO trainers (
      trainer_key, slug, name, role, bio, focus_json, tone, image, image_alt,
      sort_order, status, profile_json
    )
    VALUES (
      ${trainerKey}, ${slug}, ${name}, ${role}, ${bio}, ${focusJson}, ${tone},
      ${image}, ${imageAlt}, ${sortOrder}, ${status}, ${profileJson}
    )
    RETURNING id
  `;

  const created = await getTrainerById(Number(rows[0].id));
  if (!created) throw new Error("Failed to load created trainer.");
  return created;
}

/**
 * Full update by id.
 */
export async function updateTrainer(
  id: number,
  input: TrainerWriteInput,
): Promise<TrainerRecord | null> {
  await ensureSchema();
  const current = await getTrainerById(id);
  if (!current) return null;

  const trainerKey = input.trainerKey.trim().toLowerCase();
  const slug = input.slug.trim().toLowerCase();
  const name = input.name.trim();
  const role = input.role.trim();
  const bio = (input.bio ?? "").trim();
  const focus = (input.focus ?? []).map((f) => f.trim()).filter(Boolean);
  const tone = (input.tone ?? "c1").trim() || "c1";
  const image = (input.image ?? "").trim();
  const imageAlt = (input.imageAlt ?? "").trim() || name;
  const sortOrder = Number.isFinite(input.sortOrder) ? Number(input.sortOrder) : 0;
  const status = normalizeStatus(input.status);
  const profileJson =
    input.profile !== undefined
      ? input.profile
        ? JSON.stringify(input.profile)
        : null
      : current.profile
        ? JSON.stringify(current.profile)
        : null;
  const focusJson = JSON.stringify(focus);
  const updatedAt = nowIso();

  if (!trainerKey) throw new Error("Trainer key is required.");
  if (!slug) throw new Error("Slug is required.");
  if (!name) throw new Error("Name is required.");

  const keyDup = await sql<{ id: number }>`
    SELECT id FROM trainers WHERE trainer_key = ${trainerKey} AND id != ${id} LIMIT 1
  `;
  if (keyDup.length > 0) throw new DuplicateTrainerError("key", trainerKey);

  const slugDup = await sql<{ id: number }>`
    SELECT id FROM trainers WHERE slug = ${slug} AND id != ${id} LIMIT 1
  `;
  if (slugDup.length > 0) throw new DuplicateTrainerError("slug", slug);

  await sql`
    UPDATE trainers
    SET trainer_key = ${trainerKey},
        slug = ${slug},
        name = ${name},
        role = ${role},
        bio = ${bio},
        focus_json = ${focusJson},
        tone = ${tone},
        image = ${image},
        image_alt = ${imageAlt},
        sort_order = ${sortOrder},
        status = ${status},
        profile_json = ${profileJson},
        updated_at = ${updatedAt}
    WHERE id = ${id}
  `;

  return getTrainerById(id);
}

/**
 * Status-only update (archive / restore / publish).
 */
export async function updateTrainerStatus(
  id: number,
  status: TrainerStatus,
): Promise<TrainerRecord | null> {
  await ensureSchema();
  const current = await getTrainerById(id);
  if (!current) return null;
  const nextStatus = normalizeStatus(status);
  const updatedAt = nowIso();
  await sql`
    UPDATE trainers
    SET status = ${nextStatus},
        updated_at = ${updatedAt}
    WHERE id = ${id}
  `;
  return getTrainerById(id);
}

/**
 * Permanent delete.
 */
export async function deleteTrainer(id: number): Promise<boolean> {
  await ensureSchema();
  const rows = await sql<{ id: number }>`
    DELETE FROM trainers WHERE id = ${id} RETURNING id
  `;
  return rows.length > 0;
}
