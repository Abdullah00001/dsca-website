/**
 * @fileoverview Shared SQL client: Neon when `DATABASE_URL` is set (preview/prod),
 * otherwise local SQLite (`SQLITE_PATH` / `data/dsca.db`).
 * @module libs/db/client
 */

import "server-only";

import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import {
  execSql as execSqlite,
  sql as sqliteSql,
} from "./sqlite";

export type DbDriver = "neon" | "sqlite";

let cachedNeon: NeonQueryFunction<false, false> | null = null;
let cachedNeonUrl = "";

/**
 * Pooled Neon URL when deployed; empty string means use local SQLite.
 */
export function getNeonDatabaseUrl(): string {
  return (
    process.env.DATABASE_URL?.trim() ||
    process.env.DATABASE_URL_UNPOOLED?.trim() ||
    ""
  );
}

/**
 * Active driver for this process.
 */
export function getDbDriver(): DbDriver {
  return getNeonDatabaseUrl() ? "neon" : "sqlite";
}

/**
 * True when a database backend is available (Neon URL or local SQLite).
 */
export function isDbConfigured(): boolean {
  return true;
}

function getNeon(): NeonQueryFunction<false, false> {
  const connectionString = getNeonDatabaseUrl();
  if (!connectionString) {
    throw new Error("Missing DATABASE_URL for Neon Postgres.");
  }
  if (!cachedNeon || cachedNeonUrl !== connectionString) {
    cachedNeon = neon(connectionString);
    cachedNeonUrl = connectionString;
  }
  return cachedNeon;
}

/**
 * Tagged-template SQL that returns row arrays. Async so Neon + SQLite share one API.
 */
export async function sql<T = Record<string, unknown>>(
  strings: TemplateStringsArray,
  ...values: unknown[]
): Promise<T[]> {
  if (getDbDriver() === "neon") {
    const rows = await getNeon()(strings, ...values);
    return rows as T[];
  }
  return sqliteSql<T>(strings, ...values);
}

/**
 * Multi-statement DDL for SQLite only. Neon callers should issue one `sql` each.
 */
export function execSqliteDdl(statement: string): void {
  execSqlite(statement);
}

/**
 * ISO timestamp suitable for both SQLite TEXT and Postgres TIMESTAMPTZ columns.
 */
export function nowIso(): string {
  return new Date().toISOString();
}
