/**
 * @fileoverview Helpers for admin blog body text ↔ article sections.
 * @module features/blog/lib/blog-body
 */

/**
 * Parses admin body text into article sections.
 * Use `## Heading` lines to start sections; blank lines separate paragraphs.
 */
export function parseBlogBody(
  body: string,
): { heading: string; paragraphs: string[] }[] {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const sections: { heading: string; paragraphs: string[] }[] = [];
  let currentHeading = "Article";
  let paragraphBuffer: string[] = [];
  const paragraphs: string[] = [];

  function flushParagraph() {
    const text = paragraphBuffer.join(" ").trim();
    paragraphBuffer = [];
    if (text) paragraphs.push(text);
  }

  function flushSection() {
    flushParagraph();
    if (paragraphs.length > 0 || sections.length === 0) {
      sections.push({
        heading: currentHeading,
        paragraphs: [...paragraphs],
      });
    }
    paragraphs.length = 0;
  }

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const headingMatch = /^##\s+(.+)$/.exec(line.trim());
    if (headingMatch) {
      flushSection();
      currentHeading = headingMatch[1].trim();
      continue;
    }
    if (line.trim() === "") {
      flushParagraph();
      continue;
    }
    paragraphBuffer.push(line.trim());
  }

  flushSection();

  return sections.filter(
    (section) => section.paragraphs.length > 0 || section.heading !== "Article",
  );
}

/**
 * Formats an ISO date string for article cards.
 */
export function formatBlogDisplayDate(isoDate: string): string {
  const clean = isoDate.trim();
  if (!clean) return "";
  const date = new Date(clean);
  if (Number.isNaN(date.getTime())) return clean;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Slugifies a label for category / post URLs.
 */
export function slugifyBlogValue(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
