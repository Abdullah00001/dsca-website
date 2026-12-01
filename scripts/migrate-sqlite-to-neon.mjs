/**
 * @fileoverview Migrates all certificates from local SQLite (`data/dsca.db`) into Neon Postgres (`DATABASE_URL_UNPOOLED` or `DATABASE_URL`).
 * Idempotent: safe to re-run without duplicating rows.
 *
 * Usage:
 *   node --env-file=.env scripts/migrate-sqlite-to-neon.mjs
 */

import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Client } from "pg";

const SQLITE_PATH = path.join(process.cwd(), "data", "dsca.db");

async function main() {
  const connectionString =
    process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

  if (!connectionString) {
    console.error("Missing DATABASE_URL_UNPOOLED or DATABASE_URL in environment.");
    process.exit(1);
  }

  const sqlite = new DatabaseSync(SQLITE_PATH, { readOnly: true });
  const rows = sqlite
    .prepare(
      `SELECT roll, student_name, course_name, issue_date, certificate_pdf, wp_post_id
       FROM certificates
       ORDER BY id ASC`,
    )
    .all();
  sqlite.close();

  console.log(`Loaded ${rows.length} certificates from ${SQLITE_PATH}`);

  const pg = new Client({ connectionString });
  await pg.connect();

  try {
    await pg.query(`
      CREATE TABLE IF NOT EXISTS certificates (
        id SERIAL PRIMARY KEY,
        roll TEXT NOT NULL UNIQUE,
        student_name TEXT NOT NULL,
        course_name TEXT NOT NULL,
        issue_date TEXT NOT NULL DEFAULT '',
        certificate_pdf TEXT NOT NULL DEFAULT '',
        wp_post_id INTEGER,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `);

    await pg.query(`
      CREATE INDEX IF NOT EXISTS idx_certificates_roll_lower
      ON certificates (lower(trim(roll)));
    `);

    await pg.query("BEGIN");
    let upserted = 0;

    for (const row of rows) {
      await pg.query(
        `INSERT INTO certificates (roll, student_name, course_name, issue_date, certificate_pdf, wp_post_id)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (roll) DO UPDATE SET
           student_name = EXCLUDED.student_name,
           course_name = EXCLUDED.course_name,
           issue_date = EXCLUDED.issue_date,
           certificate_pdf = EXCLUDED.certificate_pdf,
           wp_post_id = EXCLUDED.wp_post_id,
           updated_at = now()`,
        [
          row.roll,
          row.student_name,
          row.course_name,
          row.issue_date ?? "",
          row.certificate_pdf ?? "",
          row.wp_post_id ?? null,
        ],
      );
      upserted += 1;
    }

    await pg.query("COMMIT");

    const countRes = await pg.query("SELECT COUNT(*)::int AS total FROM certificates");
    console.log(
      `Upserted ${upserted} certificates into Neon Postgres (total rows: ${countRes.rows[0].total}).`,
    );
  } catch (err) {
    await pg.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    await pg.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

