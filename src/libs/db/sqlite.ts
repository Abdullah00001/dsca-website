/**
 * @fileoverview Local SQLite access via Node built-in `node:sqlite`.
 * Used when `DATABASE_URL` is unset (local/dev). Preview/prod should set Neon.
 * Default file: `data/dsca.db` (override with `SQLITE_PATH`).
 * @module libs/db/sqlite
 */

import "server-only";

import fs from "node:fs";
import path from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";

let cachedDb: DatabaseSync | null = null;
let cachedPath = "";

/**
 * Absolute path to the SQLite database file.
 */
export function getSqlitePath(): string {
  const fromEnv = process.env.SQLITE_PATH?.trim();
  if (fromEnv) {
    return path.isAbsolute(fromEnv)
      ? fromEnv
      : path.join(process.cwd(), fromEnv);
  }
  return path.join(process.cwd(), "data", "dsca.db");
}

/**
 * Local SQLite is always available for this project (file created on first use).
 */
export function isSqliteConfigured(): boolean {
  return true;
}

function bindValue(value: unknown): SQLInputValue {
  if (value === undefined) return null;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (
    value === null ||
    typeof value === "number" ||
    typeof value === "bigint" ||
    typeof value === "string" ||
    value instanceof Uint8Array
  ) {
    return value;
  }
  return String(value);
}

/**
 * Opens (and caches) the shared SQLite connection with foreign keys + WAL.
 */
export function getDb(): DatabaseSync {
  const dbPath = getSqlitePath();
  if (cachedDb && cachedPath === dbPath) {
    return cachedDb;
  }

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA journal_mode = WAL;");
  cachedDb = db;
  cachedPath = dbPath;
  return db;
}

/**
 * Neon-style tagged template → `?` placeholders. Always returns row arrays
 * (including `RETURNING` inserts/updates/deletes).
 */
export function sql<T = Record<string, unknown>>(
  strings: TemplateStringsArray,
  ...values: unknown[]
): T[] {
  const db = getDb();
  let query = "";
  const params: SQLInputValue[] = [];

  for (let i = 0; i < strings.length; i += 1) {
    query += strings[i];
    if (i < values.length) {
      query += "?";
      params.push(bindValue(values[i]));
    }
  }

  return db.prepare(query).all(...params) as T[];
}

/**
 * Runs raw DDL / multi-statement SQL with no bind params.
 */
export function execSql(statement: string): void {
  getDb().exec(statement);
}
