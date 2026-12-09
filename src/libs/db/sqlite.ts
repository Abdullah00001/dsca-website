/**
 * @fileoverview Local SQLite access via Node built-in `node:sqlite`.
 * Used when `DATABASE_URL` is unset (local/dev). Preview/prod should set Neon.
 * Default file lives outside the Next project tree so DB writes do not trigger
 * Turbopack/HMR reload loops. Override with `SQLITE_PATH`.
 * @module libs/db/sqlite
 */

import "server-only";

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";

let cachedDb: DatabaseSync | null = null;
let cachedPath = "";
let migratedLegacy = false;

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
  // Prefer a path outside the repo so Turbopack does not reload on DB writes.
  const preferred = path.join(os.homedir(), ".cache", "dsca-website", "dsca.db");
  try {
    fs.mkdirSync(path.dirname(preferred), { recursive: true });
    return preferred;
  } catch {
    return path.join(process.cwd(), ".local", "dsca.db");
  }
}

function legacyProjectDbPath(): string {
  return path.join(process.cwd(), "data", "dsca.db");
}

/**
 * One-time copy from historical `data/dsca.db` into the cache path.
 */
function migrateLegacyDbIfNeeded(dbPath: string): void {
  if (migratedLegacy) return;
  migratedLegacy = true;

  if (fs.existsSync(dbPath)) return;
  const legacy = legacyProjectDbPath();
  if (!fs.existsSync(legacy)) return;

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  fs.copyFileSync(legacy, dbPath);
  for (const suffix of ["-wal", "-shm", "-journal"]) {
    const side = `${legacy}${suffix}`;
    if (fs.existsSync(side)) {
      try {
        fs.copyFileSync(side, `${dbPath}${suffix}`);
      } catch {
        // ignore sidecar copy failures
      }
    }
  }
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

function isSqliteIoError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return /disk I\/O error|SQLITE_IOERR|unable to open|database is locked/i.test(
    message,
  );
}

function clearStaleSidecars(dbPath: string): void {
  for (const suffix of ["-wal", "-shm", "-journal"]) {
    const sidecar = `${dbPath}${suffix}`;
    try {
      if (fs.existsSync(sidecar)) fs.unlinkSync(sidecar);
    } catch {
      // Best-effort.
    }
  }
}

function resetCachedDb(): void {
  if (!cachedDb) return;
  try {
    cachedDb.close();
  } catch {
    // ignore close errors
  }
  cachedDb = null;
  cachedPath = "";
}

function openDatabase(dbPath: string): DatabaseSync {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  migrateLegacyDbIfNeeded(dbPath);
  const db = new DatabaseSync(dbPath);
  // Read-only pragmas only — do not set journal_mode here (rewrites the file
  // and previously caused an infinite Next.js reload loop).
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 8000;");
  return db;
}

/**
 * Opens (and caches) the shared SQLite connection with foreign keys.
 */
export function getDb(): DatabaseSync {
  const dbPath = getSqlitePath();
  if (cachedDb && cachedPath === dbPath) {
    return cachedDb;
  }

  try {
    const db = openDatabase(dbPath);
    cachedDb = db;
    cachedPath = dbPath;
    return db;
  } catch (err) {
    if (!isSqliteIoError(err)) throw err;
    resetCachedDb();
    clearStaleSidecars(dbPath);
    const db = openDatabase(dbPath);
    cachedDb = db;
    cachedPath = dbPath;
    return db;
  }
}

function withIoRetry<T>(run: (db: DatabaseSync) => T): T {
  try {
    return run(getDb());
  } catch (err) {
    if (!isSqliteIoError(err)) throw err;
    const dbPath = getSqlitePath();
    resetCachedDb();
    clearStaleSidecars(dbPath);
    return run(getDb());
  }
}

/**
 * Neon-style tagged template → `?` placeholders. Always returns row arrays
 * (including `RETURNING` inserts/updates/deletes).
 */
export function sql<T = Record<string, unknown>>(
  strings: TemplateStringsArray,
  ...values: unknown[]
): T[] {
  return withIoRetry((db) => {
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
  });
}

/**
 * Runs raw DDL / multi-statement SQL with no bind params.
 * Splits on `;` so a partial batch can recover after an I/O retry.
 */
export function execSql(statement: string): void {
  const chunks = statement
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean);

  withIoRetry((db) => {
    for (const chunk of chunks) {
      db.exec(`${chunk};`);
    }
  });
}
