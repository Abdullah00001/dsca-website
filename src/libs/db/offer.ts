/**
 * @fileoverview Site offer popup settings (Neon / SQLite singleton).
 * @module libs/db/offer
 */

import "server-only";

import {
  execSqliteDdl,
  getDbDriver,
  isDbConfigured,
  nowIso,
  sql,
} from "@/libs/db/client";

export interface OfferRecord {
  id: number;
  enabled: boolean;
  eyebrow: string;
  title: string;
  message: string;
  linkHref: string;
  linkLabel: string;
  imageUrl: string;
  delayMs: number;
  updatedAt: string;
}

export interface OfferWriteInput {
  enabled: boolean;
  eyebrow?: string;
  title: string;
  message: string;
  linkHref?: string;
  linkLabel?: string;
  imageUrl?: string;
  delayMs?: number;
}

type OfferRow = {
  id: number;
  enabled: number | boolean;
  eyebrow: string;
  title: string;
  message: string;
  link_href: string;
  link_label: string;
  image_url: string;
  delay_ms: number;
  updated_at: string;
};

let schemaReady = false;

function asBool(value: number | boolean): boolean {
  return value === true || value === 1;
}

function mapRow(row: OfferRow): OfferRecord {
  return {
    id: row.id,
    enabled: asBool(row.enabled),
    eyebrow: row.eyebrow ?? "",
    title: row.title ?? "",
    message: row.message ?? "",
    linkHref: row.link_href ?? "",
    linkLabel: row.link_label ?? "",
    imageUrl: row.image_url ?? "",
    delayMs: Number(row.delay_ms) || 5000,
    updatedAt: row.updated_at,
  };
}

const EMPTY: OfferRecord = {
  id: 1,
  enabled: false,
  eyebrow: "",
  title: "",
  message: "",
  linkHref: "",
  linkLabel: "",
  imageUrl: "",
  delayMs: 5000,
  updatedAt: "",
};

async function ensureSchema(): Promise<void> {
  if (schemaReady) return;

  if (getDbDriver() === "neon") {
    await sql`
      CREATE TABLE IF NOT EXISTS site_offer (
        id INTEGER PRIMARY KEY,
        enabled BOOLEAN NOT NULL DEFAULT false,
        eyebrow TEXT NOT NULL DEFAULT '',
        title TEXT NOT NULL DEFAULT '',
        message TEXT NOT NULL DEFAULT '',
        link_href TEXT NOT NULL DEFAULT '',
        link_label TEXT NOT NULL DEFAULT '',
        image_url TEXT NOT NULL DEFAULT '',
        delay_ms INTEGER NOT NULL DEFAULT 5000,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `;
  } else {
    execSqliteDdl(`
      CREATE TABLE IF NOT EXISTS site_offer (
        id INTEGER PRIMARY KEY,
        enabled INTEGER NOT NULL DEFAULT 0,
        eyebrow TEXT NOT NULL DEFAULT '',
        title TEXT NOT NULL DEFAULT '',
        message TEXT NOT NULL DEFAULT '',
        link_href TEXT NOT NULL DEFAULT '',
        link_label TEXT NOT NULL DEFAULT '',
        image_url TEXT NOT NULL DEFAULT '',
        delay_ms INTEGER NOT NULL DEFAULT 5000,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
  }

  schemaReady = true;
}

async function ensureRow(): Promise<OfferRecord> {
  await ensureSchema();
  const existing = await sql<OfferRow>`
    SELECT id, enabled, eyebrow, title, message, link_href, link_label,
           image_url, delay_ms, updated_at
    FROM site_offer
    WHERE id = 1
    LIMIT 1
  `;
  if (existing[0]) return mapRow(existing[0]);

  const stamp = nowIso();
  if (getDbDriver() === "neon") {
    await sql`
      INSERT INTO site_offer (
        id, enabled, eyebrow, title, message, link_href, link_label,
        image_url, delay_ms, updated_at
      ) VALUES (
        1, false, '', '', '', '', '', '', 5000, ${stamp}
      )
      ON CONFLICT (id) DO NOTHING
    `;
  } else {
    await sql`
      INSERT OR IGNORE INTO site_offer (
        id, enabled, eyebrow, title, message, link_href, link_label,
        image_url, delay_ms, updated_at
      ) VALUES (
        1, 0, '', '', '', '', '', '', 5000, ${stamp}
      )
    `;
  }

  const rows = await sql<OfferRow>`
    SELECT id, enabled, eyebrow, title, message, link_href, link_label,
           image_url, delay_ms, updated_at
    FROM site_offer
    WHERE id = 1
    LIMIT 1
  `;
  return rows[0] ? mapRow(rows[0]) : { ...EMPTY, updatedAt: stamp };
}

/**
 * True when offer storage is available.
 */
export function isOfferDbConfigured(): boolean {
  return isDbConfigured();
}

/**
 * Reads the singleton offer popup settings.
 */
export async function getOffer(): Promise<OfferRecord> {
  return ensureRow();
}

/**
 * Updates the site offer popup.
 */
export async function upsertOffer(input: OfferWriteInput): Promise<OfferRecord> {
  await ensureRow();
  const stamp = nowIso();
  const enabled = Boolean(input.enabled);
  const eyebrow = (input.eyebrow ?? "").trim();
  const title = input.title.trim();
  const message = input.message.trim();
  const linkHref = (input.linkHref ?? "").trim();
  const linkLabel = (input.linkLabel ?? "").trim();
  const imageUrl = (input.imageUrl ?? "").trim();
  const delayMs = Math.min(
    15000,
    Math.max(0, Number(input.delayMs) || 5000),
  );

  if (getDbDriver() === "neon") {
    await sql`
      UPDATE site_offer
      SET enabled = ${enabled},
          eyebrow = ${eyebrow},
          title = ${title},
          message = ${message},
          link_href = ${linkHref},
          link_label = ${linkLabel},
          image_url = ${imageUrl},
          delay_ms = ${delayMs},
          updated_at = ${stamp}
      WHERE id = 1
    `;
  } else {
    await sql`
      UPDATE site_offer
      SET enabled = ${enabled ? 1 : 0},
          eyebrow = ${eyebrow},
          title = ${title},
          message = ${message},
          link_href = ${linkHref},
          link_label = ${linkLabel},
          image_url = ${imageUrl},
          delay_ms = ${delayMs},
          updated_at = ${stamp}
      WHERE id = 1
    `;
  }

  return getOffer();
}
