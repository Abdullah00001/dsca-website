/**
 * @fileoverview Public legal page ids. Safe to import from client components.
 * @module features/legal/lib/legal-slugs
 */

export const LEGAL_PAGES = {
  privacy: {
    title: "Privacy policy",
    href: "/privacy-policy",
    crumb: "Privacy policy",
    titleLead: "Privacy",
    titleAccent: "policy",
  },
  terms: {
    title: "Terms and conditions",
    href: "/terms-and-conditions",
    crumb: "Terms and conditions",
    titleLead: "Terms and",
    titleAccent: "conditions",
  },
} as const;

export type LegalSlug = keyof typeof LEGAL_PAGES;

export type LegalSection = {
  id: string;
  heading: string;
};

/**
 * Heading text with emphasis markers removed, so the contents id matches
 * the text the markdown renderer shows.
 *
 * @param value - Raw heading source or rendered text.
 */
export function plainHeading(value: string): string {
  return value.replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();
}

/**
 * Stable anchor id. Repeated headings get a numeric suffix.
 *
 * @param heading - Visible heading text.
 * @param seen - Counts already used for this document.
 */
export function legalHeadingId(heading: string, seen: Map<string, number>): string {
  const base =
    plainHeading(heading)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "section";
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

/**
 * True for the two editable legal documents.
 *
 * @param value - Route or file slug.
 */
export function isLegalSlug(value: string): value is LegalSlug {
  return value === "privacy" || value === "terms";
}
