/**
 * @fileoverview Read and write the privacy and terms MDX files.
 * @module features/legal/lib/legal-content
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  legalHeadingId,
  plainHeading,
  type LegalSection,
  type LegalSlug,
} from "@/features/legal/lib/legal-slugs";

export type { LegalSection };

export type LegalDocument = {
  slug: LegalSlug;
  updated: string;
  updatedLabel: string;
  body: string;
  sections: LegalSection[];
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

/**
 * Absolute path of one legal document. Slug is an allowlisted union.
 *
 * @param slug - `privacy` or `terms`.
 */
function legalPath(slug: LegalSlug): string {
  return path.join(process.cwd(), "content", "legal", `${slug}.mdx`);
}

/**
 * Formats `YYYY-MM-DD` as `19 October 2026`.
 *
 * @param iso - Calendar date from frontmatter.
 */
export function formatUpdated(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) {
    return iso;
  }
  const month = MONTHS[Number(match[2]) - 1];
  if (!month) {
    return iso;
  }
  return `${Number(match[3])} ${month} ${match[1]}`;
}

/**
 * Today's date in the server's local calendar, as `YYYY-MM-DD`.
 */
export function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/**
 * Drops one leading frontmatter block so a pasted file is not wrapped twice.
 *
 * @param source - Editor body.
 */
export function stripFrontmatter(source: string): string {
  return source.replace(FRONTMATTER, "").trim();
}

/**
 * True when the body has at least one markdown section heading.
 *
 * @param body - Markdown without frontmatter.
 */
export function hasLegalHeading(body: string): boolean {
  return /^##\s+\S/m.test(body);
}

/**
 * True when the body contains raw HTML or a scriptable URL.
 *
 * @param body - Markdown without frontmatter.
 */
export function hasUnsafeMarkup(body: string): boolean {
  return /<\/?[a-z][^>\n]*>/i.test(body) || /javascript\s*:/i.test(body);
}

/**
 * Splits frontmatter and `##` headings from a legal file.
 *
 * @param source - Full MDX file contents.
 */
export function parseLegalSource(source: string): {
  updated: string;
  body: string;
  sections: LegalSection[];
} {
  let updated = "2026-10-19";
  let body = source.trim();
  const frontmatter = FRONTMATTER.exec(source);
  if (frontmatter) {
    const updatedLine = /^updated:\s*(\d{4}-\d{2}-\d{2})\s*$/m.exec(frontmatter[1]);
    if (updatedLine) {
      updated = updatedLine[1];
    }
    body = source.slice(frontmatter[0].length).trim();
  }

  const sections: LegalSection[] = [];
  const seen = new Map<string, number>();
  for (const line of body.split(/\r?\n/)) {
    const heading = /^##\s+(.+?)\s*#*\s*$/.exec(line);
    if (!heading) {
      continue;
    }
    const title = plainHeading(heading[1]);
    sections.push({ id: legalHeadingId(title, seen), heading: title });
  }

  return { updated, body, sections };
}

/**
 * Reads one legal document from disk.
 *
 * @param slug - `privacy` or `terms`.
 */
export async function readLegal(slug: LegalSlug): Promise<LegalDocument> {
  const source = await readFile(legalPath(slug), "utf8");
  const parsed = parseLegalSource(source);
  return {
    slug,
    updated: parsed.updated,
    updatedLabel: formatUpdated(parsed.updated),
    body: parsed.body,
    sections: parsed.sections,
  };
}

/**
 * Replaces one legal document and stamps today's date.
 *
 * @param slug - `privacy` or `terms`.
 * @param body - Markdown section body, without frontmatter.
 */
export async function writeLegal(slug: LegalSlug, body: string): Promise<LegalDocument> {
  const updated = todayIso();
  const source = `---\nupdated: ${updated}\n---\n\n${stripFrontmatter(body)}\n`;
  await writeFile(legalPath(slug), source, "utf8");
  return readLegal(slug);
}
