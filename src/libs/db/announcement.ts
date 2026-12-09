/**
 * @fileoverview Site announcement bar settings (Neon / SQLite singleton).
 * @module libs/db/announcement
 */

import "server-only";

import {
  execSqliteDdl,
  getDbDriver,
  isDbConfigured,
  nowIso,
  sql,
} from "@/libs/db/client";

export interface AnnouncementRecord {
  id: number;
  enabled: boolean;
  message: string;
  linkHref: string;
  linkLabel: string;
  dismissible: boolean;
  updatedAt: string;
}

export interface AnnouncementWriteInput {
  enabled: boolean;
  message: string;
  linkHref?: string;
  linkLabel?: string;
  dismissible?: boolean;
}

type AnnouncementRow = {
  id: number;
  enabled: number | boolean;
  message: string;
  link_href: string;
  link_label: string;
  dismissible: number | boolean;
  updated_at: string;
};

let schemaReady = false;

function asBool(value: number | boolean): boolean {
  return value === true || value === 1;
}

function mapRow(row: AnnouncementRow): AnnouncementRecord {
  return {
    id: row.id,
    enabled: asBool(row.enabled),
    message: row.message ?? "",
    linkHref: row.link_href ?? "",
    linkLabel: row.link_label ?? "",
    dismissible: asBool(row.dismissible),
    updatedAt: row.updated_at,
  };
}

const EMPTY: AnnouncementRecord = {
  id: 1,
  enabled: false,
  message: "",
  linkHref: "",
  linkLabel: "",
  dismissible: false,
  updatedAt: "",
};

async function ensureSchema(): Promise<void> {
  if (schemaReady) return;

  if (getDbDriver() === "neon") {
    await sql`
      CREATE TABLE IF NOT EXISTS site_announcement (
        id INTEGER PRIMARY KEY,
        enabled BOOLEAN NOT NULL DEFAULT false,
        message TEXT NOT NULL DEFAULT '',
        link_href TEXT NOT NULL DEFAULT '',
        link_label TEXT NOT NULL DEFAULT '',
        dismissible BOOLEAN NOT NULL DEFAULT false,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `;
  } else {
    execSqliteDdl(`
      CREATE TABLE IF NOT EXISTS site_announcement (
        id INTEGER PRIMARY KEY,
        enabled INTEGER NOT NULL DEFAULT 0,
        message TEXT NOT NULL DEFAULT '',
        link_href TEXT NOT NULL DEFAULT '',
        link_label TEXT NOT NULL DEFAULT '',
        dismissible INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
  }

  schemaReady = true;
}

async function ensureRow(): Promise<AnnouncementRecord> {
  await ensureSchema();
  const existing = await sql<AnnouncementRow>`
    SELECT id, enabled, message, link_href, link_label, dismissible, updated_at
    FROM site_announcement
    WHERE id = 1
    LIMIT 1
  `;
  if (existing[0]) return mapRow(existing[0]);

  const stamp = nowIso();
  if (getDbDriver() === "neon") {
    await sql`
      INSERT INTO site_announcement (
        id, enabled, message, link_href, link_label, dismissible, updated_at
      ) VALUES (
        1, false, '', '', '', false, ${stamp}
      )
      ON CONFLICT (id) DO NOTHING
    `;
  } else {
    await sql`
      INSERT OR IGNORE INTO site_announcement (
        id, enabled, message, link_href, link_label, dismissible, updated_at
      ) VALUES (
        1, 0, '', '', '', 0, ${stamp}
      )
    `;
  }

  const rows = await sql<AnnouncementRow>`
    SELECT id, enabled, message, link_href, link_label, dismissible, updated_at
    FROM site_announcement
    WHERE id = 1
    LIMIT 1
  `;
  return rows[0] ? mapRow(rows[0]) : { ...EMPTY, updatedAt: stamp };
}

/**
 * True when announcement storage is available.
 */
export function isAnnouncementDbConfigured(): boolean {
  return isDbConfigured();
}

/**
 * Reads the singleton announcement settings (creates the row if missing).
 */
export async function getAnnouncement(): Promise<AnnouncementRecord> {
  return ensureRow();
}

/**
 * Updates the site announcement bar (enabled flag + copy + optional CTA).
 */
export async function upsertAnnouncement(
  input: AnnouncementWriteInput,
): Promise<AnnouncementRecord> {
  await ensureRow();
  const stamp = nowIso();
  const enabled = Boolean(input.enabled);
  const message = input.message.trim();
  const linkHref = (input.linkHref ?? "").trim();
  const linkLabel = (input.linkLabel ?? "").trim();
  const dismissible = false;

  if (getDbDriver() === "neon") {
    await sql`
      UPDATE site_announcement
      SET enabled = ${enabled},
          message = ${message},
          link_href = ${linkHref},
          link_label = ${linkLabel},
          dismissible = ${dismissible},
          updated_at = ${stamp}
      WHERE id = 1
    `;
  } else {
    await sql`
      UPDATE site_announcement
      SET enabled = ${enabled ? 1 : 0},
          message = ${message},
          link_href = ${linkHref},
          link_label = ${linkLabel},
          dismissible = ${dismissible ? 1 : 0},
          updated_at = ${stamp}
      WHERE id = 1
    `;
  }

  return getAnnouncement();
}
