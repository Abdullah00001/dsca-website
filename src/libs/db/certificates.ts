/**
 * @fileoverview Certificate repository (Neon on preview/prod, SQLite locally).
 * @module libs/db/certificates
 */

import "server-only";

import {
  execSqliteDdl,
  getDbDriver,
  nowIso,
  sql,
} from "@/libs/db/client";

export interface CertificateRecord {
  id: number;
  roll: string;
  studentName: string;
  courseName: string;
  issueDate: string;
  certificatePdf: string;
  createdAt: string;
  updatedAt: string;
}

export type PublicCertificateRecord = Omit<
  CertificateRecord,
  "id" | "createdAt" | "updatedAt"
>;

export interface CertificateWriteInput {
  roll: string;
  studentName: string;
  courseName: string;
  issueDate?: string;
  certificatePdf?: string;
}

export class DuplicateRollError extends Error {
  constructor(roll: string) {
    super(`Certificate roll "${roll}" already exists.`);
    this.name = "DuplicateRollError";
  }
}

type CertificateRow = {
  id: number;
  roll: string;
  student_name: string;
  course_name: string;
  issue_date: string;
  certificate_pdf: string;
  created_at: string;
  updated_at: string;
};

let schemaReady = false;

async function ensureSchema(): Promise<void> {
  if (schemaReady) return;

  if (getDbDriver() === "neon") {
    await sql`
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
      )
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS idx_certificates_roll_lower
      ON certificates (lower(trim(roll)))
    `;
  } else {
    execSqliteDdl(`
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
      CREATE INDEX IF NOT EXISTS idx_certificates_roll_lower
        ON certificates (lower(trim(roll)));
    `);
  }

  schemaReady = true;
}

function asText(value: unknown): string {
  if (value == null) return "";
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function mapRow(row: CertificateRow): CertificateRecord {
  return {
    id: Number(row.id),
    roll: row.roll,
    studentName: row.student_name,
    courseName: row.course_name,
    issueDate: row.issue_date ?? "",
    certificatePdf: row.certificate_pdf ?? "",
    createdAt: asText(row.created_at),
    updatedAt: asText(row.updated_at),
  };
}

/**
 * Looks up a certificate by exact trimmed case-insensitive roll / serial code.
 */
export async function verifyCertificateByCode(
  code: string,
): Promise<PublicCertificateRecord | null> {
  const clean = code.trim();
  if (!clean) return null;

  await ensureSchema();
  const rows = await sql<
    Pick<
      CertificateRow,
      | "roll"
      | "student_name"
      | "course_name"
      | "issue_date"
      | "certificate_pdf"
    >
  >`
    SELECT roll, student_name, course_name, issue_date, certificate_pdf
    FROM certificates
    WHERE lower(trim(roll)) = lower(trim(${clean}))
    LIMIT 1
  `;

  const row = rows[0];
  if (!row) return null;

  return {
    roll: row.roll,
    studentName: row.student_name,
    courseName: row.course_name,
    issueDate: row.issue_date ?? "",
    certificatePdf: row.certificate_pdf ?? "",
  };
}

/**
 * Lists certificates for admin search & pagination.
 */
export async function listCertificates({
  query = "",
  page = 1,
  limit = 25,
}: {
  query?: string;
  page?: number;
  limit?: number;
} = {}): Promise<{
  items: CertificateRecord[];
  total: number;
  page: number;
  limit: number;
}> {
  await ensureSchema();
  const safeLimit = Math.min(Math.max(limit, 1), 100);
  const safePage = Math.max(page, 1);
  const offset = (safePage - 1) * safeLimit;
  const cleanQuery = query.trim();

  if (cleanQuery) {
    const like = `%${cleanQuery.toLowerCase()}%`;
    const countRows = await sql<{ count: number }>`
      SELECT COUNT(*) AS count
      FROM certificates
      WHERE lower(roll) LIKE ${like}
         OR lower(student_name) LIKE ${like}
         OR lower(course_name) LIKE ${like}
    `;

    const rows = await sql<CertificateRow>`
      SELECT id, roll, student_name, course_name, issue_date, certificate_pdf,
             created_at, updated_at
      FROM certificates
      WHERE lower(roll) LIKE ${like}
         OR lower(student_name) LIKE ${like}
         OR lower(course_name) LIKE ${like}
      ORDER BY id DESC
      LIMIT ${safeLimit} OFFSET ${offset}
    `;

    return {
      items: rows.map(mapRow),
      total: Number(countRows[0]?.count ?? 0),
      page: safePage,
      limit: safeLimit,
    };
  }

  const countRows = await sql<{ count: number }>`
    SELECT COUNT(*) AS count FROM certificates
  `;

  const rows = await sql<CertificateRow>`
    SELECT id, roll, student_name, course_name, issue_date, certificate_pdf,
           created_at, updated_at
    FROM certificates
    ORDER BY id DESC
    LIMIT ${safeLimit} OFFSET ${offset}
  `;

  return {
    items: rows.map(mapRow),
    total: Number(countRows[0]?.count ?? 0),
    page: safePage,
    limit: safeLimit,
  };
}

/**
 * Total count of certificates.
 */
export async function getCertificateCount(): Promise<number> {
  await ensureSchema();
  const rows = await sql<{ count: number }>`
    SELECT COUNT(*) AS count FROM certificates
  `;
  return Number(rows[0]?.count ?? 0);
}

/**
 * Inserts a new certificate record. Throws {@link DuplicateRollError} if the roll exists.
 */
export async function createCertificate(
  input: CertificateWriteInput,
): Promise<CertificateRecord> {
  await ensureSchema();
  const roll = input.roll.trim();
  const studentName = input.studentName.trim();
  const courseName = input.courseName.trim();
  const issueDate = (input.issueDate ?? "").trim();
  const certificatePdf = (input.certificatePdf ?? "").trim();

  const existing = await sql<{ id: number }>`
    SELECT id FROM certificates WHERE lower(trim(roll)) = lower(trim(${roll})) LIMIT 1
  `;

  if (existing.length > 0) {
    throw new DuplicateRollError(roll);
  }

  const rows = await sql<CertificateRow>`
    INSERT INTO certificates (roll, student_name, course_name, issue_date, certificate_pdf)
    VALUES (${roll}, ${studentName}, ${courseName}, ${issueDate}, ${certificatePdf})
    RETURNING id, roll, student_name, course_name, issue_date, certificate_pdf,
              created_at, updated_at
  `;

  return mapRow(rows[0]);
}

/**
 * Updates an existing certificate record by id.
 */
export async function updateCertificate(
  id: number,
  input: CertificateWriteInput,
): Promise<CertificateRecord | null> {
  await ensureSchema();

  const current = await sql<{ id: number }>`
    SELECT id FROM certificates WHERE id = ${id} LIMIT 1
  `;

  if (current.length === 0) return null;

  const roll = input.roll.trim();
  const studentName = input.studentName.trim();
  const courseName = input.courseName.trim();
  const issueDate = (input.issueDate ?? "").trim();
  const certificatePdf = (input.certificatePdf ?? "").trim();
  const updatedAt = nowIso();

  const duplicate = await sql<{ id: number }>`
    SELECT id FROM certificates
    WHERE lower(trim(roll)) = lower(trim(${roll})) AND id != ${id}
    LIMIT 1
  `;

  if (duplicate.length > 0) {
    throw new DuplicateRollError(roll);
  }

  const rows = await sql<CertificateRow>`
    UPDATE certificates
    SET roll = ${roll},
        student_name = ${studentName},
        course_name = ${courseName},
        issue_date = ${issueDate},
        certificate_pdf = ${certificatePdf},
        updated_at = ${updatedAt}
    WHERE id = ${id}
    RETURNING id, roll, student_name, course_name, issue_date, certificate_pdf,
              created_at, updated_at
  `;

  return rows[0] ? mapRow(rows[0]) : null;
}

/**
 * Fetches one certificate record by numeric id.
 */
export async function getCertificateById(
  id: number,
): Promise<CertificateRecord | null> {
  await ensureSchema();
  const rows = await sql<CertificateRow>`
    SELECT id, roll, student_name, course_name, issue_date, certificate_pdf,
           created_at, updated_at
    FROM certificates WHERE id = ${id} LIMIT 1
  `;

  return rows[0] ? mapRow(rows[0]) : null;
}

/**
 * Deletes a certificate by numeric primary key.
 */
export async function deleteCertificate(id: number): Promise<boolean> {
  await ensureSchema();
  const rows = await sql<{ id: number }>`
    DELETE FROM certificates WHERE id = ${id} RETURNING id
  `;
  return rows.length > 0;
}
