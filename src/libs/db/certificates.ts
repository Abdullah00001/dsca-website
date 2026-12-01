/**
 * @fileoverview Neon Postgres repository for DSCA student certificates.
 * Uses `@neondatabase/serverless` HTTP transport with pooled `DATABASE_URL`
 * for fast, stateless execution across Next.js and Vercel Serverless Functions.
 * @module libs/db/certificates
 */

import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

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

let cachedSql: NeonQueryFunction<false, false> | null = null;
let cachedUrl = "";
let schemaReadyPromise: Promise<void> | null = null;

function getSql(): NeonQueryFunction<false, false> {
  const connectionString =
    process.env.DATABASE_URL?.trim() ||
    process.env.DATABASE_URL_UNPOOLED?.trim() ||
    "";

  if (!connectionString) {
    throw new Error(
      "Missing DATABASE_URL environment variable for Neon Postgres.",
    );
  }

  if (!cachedSql || cachedUrl !== connectionString) {
    cachedSql = neon(connectionString);
    cachedUrl = connectionString;
    schemaReadyPromise = null;
  }

  return cachedSql;
}

async function ensureSchema(): Promise<void> {
  const sql = getSql();
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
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
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
}

function mapRow(row: CertificateRow): CertificateRecord {
  return {
    id: Number(row.id),
    roll: row.roll,
    studentName: row.student_name,
    courseName: row.course_name,
    issueDate: row.issue_date ?? "",
    certificatePdf: row.certificate_pdf ?? "",
    createdAt: row.created_at ?? "",
    updatedAt: row.updated_at ?? "",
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
  const sql = getSql();
  const rows = (await sql`
    SELECT roll, student_name, course_name, issue_date, certificate_pdf
    FROM certificates
    WHERE lower(trim(roll)) = lower(trim(${clean}))
    LIMIT 1
  `) as Pick<
    CertificateRow,
    "roll" | "student_name" | "course_name" | "issue_date" | "certificate_pdf"
  >[];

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
  const sql = getSql();
  const safeLimit = Math.min(Math.max(limit, 1), 100);
  const safePage = Math.max(page, 1);
  const offset = (safePage - 1) * safeLimit;
  const cleanQuery = query.trim();

  if (cleanQuery) {
    const like = `%${cleanQuery}%`;
    const countRows = (await sql`
      SELECT COUNT(*)::int AS count
      FROM certificates
      WHERE roll ILIKE ${like} OR student_name ILIKE ${like} OR course_name ILIKE ${like}
    `) as { count: number }[];

    const rows = (await sql`
      SELECT id, roll, student_name, course_name, issue_date, certificate_pdf,
             created_at::text AS created_at, updated_at::text AS updated_at
      FROM certificates
      WHERE roll ILIKE ${like} OR student_name ILIKE ${like} OR course_name ILIKE ${like}
      ORDER BY id DESC
      LIMIT ${safeLimit} OFFSET ${offset}
    `) as CertificateRow[];

    return {
      items: rows.map(mapRow),
      total: Number(countRows[0]?.count ?? 0),
      page: safePage,
      limit: safeLimit,
    };
  }

  const countRows = (await sql`
    SELECT COUNT(*)::int AS count FROM certificates
  `) as { count: number }[];

  const rows = (await sql`
    SELECT id, roll, student_name, course_name, issue_date, certificate_pdf,
           created_at::text AS created_at, updated_at::text AS updated_at
    FROM certificates
    ORDER BY id DESC
    LIMIT ${safeLimit} OFFSET ${offset}
  `) as CertificateRow[];

  return {
    items: rows.map(mapRow),
    total: Number(countRows[0]?.count ?? 0),
    page: safePage,
    limit: safeLimit,
  };
}

/**
 * Total count of certificates currently in Neon Postgres.
 */
export async function getCertificateCount(): Promise<number> {
  await ensureSchema();
  const sql = getSql();
  const rows = (await sql`
    SELECT COUNT(*)::int AS count FROM certificates
  `) as { count: number }[];
  return Number(rows[0]?.count ?? 0);
}

/**
 * Inserts a new certificate record. Throws {@link DuplicateRollError} if the roll exists.
 */
export async function createCertificate(
  input: CertificateWriteInput,
): Promise<CertificateRecord> {
  await ensureSchema();
  const sql = getSql();
  const roll = input.roll.trim();
  const studentName = input.studentName.trim();
  const courseName = input.courseName.trim();
  const issueDate = (input.issueDate ?? "").trim();
  const certificatePdf = (input.certificatePdf ?? "").trim();

  const existing = (await sql`
    SELECT id FROM certificates WHERE lower(trim(roll)) = lower(trim(${roll})) LIMIT 1
  `) as { id: number }[];

  if (existing.length > 0) {
    throw new DuplicateRollError(roll);
  }

  const rows = (await sql`
    INSERT INTO certificates (roll, student_name, course_name, issue_date, certificate_pdf)
    VALUES (${roll}, ${studentName}, ${courseName}, ${issueDate}, ${certificatePdf})
    RETURNING id, roll, student_name, course_name, issue_date, certificate_pdf,
              created_at::text AS created_at, updated_at::text AS updated_at
  `) as CertificateRow[];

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
  const sql = getSql();

  const current = (await sql`
    SELECT id FROM certificates WHERE id = ${id} LIMIT 1
  `) as { id: number }[];

  if (current.length === 0) return null;

  const roll = input.roll.trim();
  const studentName = input.studentName.trim();
  const courseName = input.courseName.trim();
  const issueDate = (input.issueDate ?? "").trim();
  const certificatePdf = (input.certificatePdf ?? "").trim();

  const duplicate = (await sql`
    SELECT id FROM certificates
    WHERE lower(trim(roll)) = lower(trim(${roll})) AND id != ${id}
    LIMIT 1
  `) as { id: number }[];

  if (duplicate.length > 0) {
    throw new DuplicateRollError(roll);
  }

  const rows = (await sql`
    UPDATE certificates
    SET roll = ${roll},
        student_name = ${studentName},
        course_name = ${courseName},
        issue_date = ${issueDate},
        certificate_pdf = ${certificatePdf},
        updated_at = now()
    WHERE id = ${id}
    RETURNING id, roll, student_name, course_name, issue_date, certificate_pdf,
              created_at::text AS created_at, updated_at::text AS updated_at
  `) as CertificateRow[];

  return rows[0] ? mapRow(rows[0]) : null;
}

/**
 * Fetches one certificate record by numeric id.
 */
export async function getCertificateById(
  id: number,
): Promise<CertificateRecord | null> {
  await ensureSchema();
  const sql = getSql();
  const rows = (await sql`
    SELECT id, roll, student_name, course_name, issue_date, certificate_pdf,
           created_at::text AS created_at, updated_at::text AS updated_at
    FROM certificates WHERE id = ${id} LIMIT 1
  `) as CertificateRow[];

  return rows[0] ? mapRow(rows[0]) : null;
}

/**
 * Deletes a certificate by numeric primary key.
 */
export async function deleteCertificate(id: number): Promise<boolean> {
  await ensureSchema();
  const sql = getSql();
  const rows = (await sql`
    DELETE FROM certificates WHERE id = ${id} RETURNING id
  `) as { id: number }[];
  return rows.length > 0;
}
