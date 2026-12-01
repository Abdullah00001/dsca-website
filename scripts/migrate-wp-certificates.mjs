/**
 * @fileoverview One-time idempotent migration of WordPress `certificate` posts
 * (`wp6o_posts` + `wp6o_postmeta`) from a `.sql.gz` or `.sql` dump into SQLite (`data/dsca.db`).
 *
 * Usage:
 *   node scripts/migrate-wp-certificates.mjs /home/abdullah/Downloads/dscapdnx_wp748.sql.gz
 */

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { DatabaseSync } from "node:sqlite";

const DEFAULT_BACKUP = "/home/abdullah/Downloads/dscapdnx_wp748.sql.gz";
const DB_PATH = path.join(process.cwd(), "data", "dsca.db");

const COURSE_NORMALIZATIONS = new Map([
  ["Barista ProfessionalBarista Professional", "Barista Professional"],
]);

const WANTED_META_KEYS = new Set([
  "roll",
  "student_name",
  "course_name",
  "issue_date",
  "certificate_pdf",
]);

function normalizeCourseName(name) {
  const clean = (name || "").trim();
  return COURSE_NORMALIZATIONS.get(clean) ?? clean;
}

function unescapeSqlString(raw) {
  if (!raw.includes("\\")) return raw;
  return raw.replace(/\\(.)/g, (_, esc) => {
    if (esc === "n") return "\n";
    if (esc === "r") return "\r";
    if (esc === "t") return "\t";
    if (esc === "0") return "\0";
    return esc;
  });
}

/**
 * Parses one complete `INSERT INTO ... VALUES ...;` block using slice-based scanning.
 */
function scanInsertStatement(stmt, colFilter, onRow) {
  const valIdx = stmt.indexOf("VALUES ");
  if (valIdx === -1) return;

  let i = valIdx + "VALUES ".length;
  const n = stmt.length;

  while (i < n) {
    if (stmt[i] === ";") break;
    if (stmt[i] !== "(") {
      i += 1;
      continue;
    }
    i += 1;

    const row = [];
    let col = 0;
    let aborted = false;

    while (i < n) {
      while (i < n && (stmt[i] === " " || stmt[i] === "\r" || stmt[i] === "\n" || stmt[i] === "\t")) {
        i += 1;
      }

      if (stmt[i] === "'") {
        i += 1;
        const start = i;
        while (i < n) {
          const c = stmt[i];
          if (c === "\\") {
            i += 2;
            continue;
          }
          if (c === "'") {
            break;
          }
          i += 1;
        }
        const value = aborted ? "" : unescapeSqlString(stmt.slice(start, i));
        i += 1;
        row.push(value);
      } else {
        const start = i;
        while (i < n && stmt[i] !== "," && stmt[i] !== ")") {
          i += 1;
        }
        const tok = stmt.slice(start, i).trim();
        if (tok === "NULL") {
          row.push(null);
        } else {
          const num = Number(tok);
          row.push(Number.isNaN(num) ? tok : num);
        }
      }

      if (!aborted && colFilter && !colFilter(col, row[col])) {
        aborted = true;
      }
      col += 1;

      while (i < n && (stmt[i] === " " || stmt[i] === "\r" || stmt[i] === "\n" || stmt[i] === "\t")) {
        i += 1;
      }
      if (i < n && stmt[i] === ",") {
        i += 1;
      } else if (i < n && stmt[i] === ")") {
        i += 1;
        break;
      }
    }

    if (!aborted) {
      onRow(row);
    }
  }
}

/**
 * Extracts `INSERT INTO `wp6o_posts`` and `INSERT INTO `wp6o_postmeta`` blocks by finding `;`
 * outside SQL string literals directly on the gunzipped string (no per-character string concats).
 */
function findTableStatements(sqlText, tableName) {
  const statements = [];
  const prefix = `INSERT INTO \`${tableName}\``;
  const n = sqlText.length;
  let pos = 0;

  while (true) {
    const start = sqlText.indexOf(prefix, pos);
    if (start === -1) break;

    let i = start;
    let inQuote = false;
    while (i < n) {
      const c = sqlText[i];
      if (inQuote) {
        if (c === "\\") {
          i += 2;
          continue;
        }
        if (c === "'") {
          inQuote = false;
        }
      } else if (c === "'") {
        inQuote = true;
      } else if (c === ";") {
        i += 1;
        break;
      }
      i += 1;
    }

    statements.push(sqlText.slice(start, i));
    pos = i;
  }

  return statements;
}

function parseBackupCertificates(filePath) {
  const buf = fs.readFileSync(filePath);
  const sqlText = filePath.endsWith(".gz")
    ? zlib.gunzipSync(buf).toString("utf8")
    : buf.toString("utf8");

  const certPosts = [];
  const certIds = new Set();

  for (const stmt of findTableStatements(sqlText, "wp6o_posts")) {
    scanInsertStatement(stmt, null, (row) => {
      if (row.length > 20 && row[20] === "certificate" && row[7] === "publish") {
        certPosts.push(row);
        certIds.add(row[0]);
      }
    });
  }

  const metaByPost = new Map();
  for (const stmt of findTableStatements(sqlText, "wp6o_postmeta")) {
    scanInsertStatement(
      stmt,
      (col, val) => {
        if (col === 1) return certIds.has(val);
        if (col === 2) return WANTED_META_KEYS.has(val);
        return true;
      },
      (row) => {
        const postId = row[1];
        const metaKey = row[2];
        let map = metaByPost.get(postId);
        if (!map) {
          map = {};
          metaByPost.set(postId, map);
        }
        map[metaKey] =
          typeof row[3] === "string" ? row[3].trim() : String(row[3] ?? "").trim();
      },
    );
  }

  return { certPosts, metaByPost };
}

function main() {
  const backupPath = process.argv[2] || DEFAULT_BACKUP;
  if (!fs.existsSync(backupPath)) {
    console.error(`Backup file not found: ${backupPath}`);
    process.exit(1);
  }

  console.log(`Reading WordPress SQL dump: ${backupPath}`);
  const { certPosts, metaByPost } = parseBackupCertificates(backupPath);
  console.log(`Found ${certPosts.length} published certificate posts.`);

  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS certificates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      roll TEXT NOT NULL UNIQUE,
      student_name TEXT NOT NULL,
      course_name TEXT NOT NULL,
      issue_date TEXT NOT NULL DEFAULT '',
      certificate_pdf TEXT NOT NULL DEFAULT '',
      wp_post_id INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_certificates_roll_lower ON certificates (lower(roll));
  `);

  const upsert = db.prepare(`
    INSERT INTO certificates (roll, student_name, course_name, issue_date, certificate_pdf, wp_post_id)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(roll) DO UPDATE SET
      student_name = excluded.student_name,
      course_name = excluded.course_name,
      issue_date = excluded.issue_date,
      certificate_pdf = excluded.certificate_pdf,
      wp_post_id = excluded.wp_post_id,
      updated_at = datetime('now')
  `);

  let count = 0;
  db.exec("BEGIN");
  try {
    for (const post of certPosts) {
      const wpPostId = post[0];
      const meta = metaByPost.get(wpPostId) || {};
      const roll = (meta.roll || String(post[5] || "")).trim();
      const studentName = (meta.student_name || "").trim();
      const courseName = normalizeCourseName(meta.course_name || "Barista Training");
      const issueDate = (meta.issue_date || "").trim();
      const certificatePdf = (meta.certificate_pdf || "").trim();

      if (!roll || !studentName) {
        continue;
      }

      upsert.run(roll, studentName, courseName, issueDate, certificatePdf, wpPostId);
      count += 1;
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  const totalRow = db.prepare("SELECT COUNT(*) AS count FROM certificates").get();
  db.close();

  console.log(`Migrated ${count} certificates into ${DB_PATH} (total rows in DB: ${totalRow.count}).`);
}

main();
