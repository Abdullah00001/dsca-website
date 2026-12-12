/**
 * @fileoverview Typed reference catalog (courses, trainers, posts, areas).
 * Copy is taken from the DSCA static site `app.js` data, not invented.
 * @module libs/catalog/reference
 */

import raw from "./reference-data.json";

/** One barista course from the reference `C` array. */
export type CatalogCourse = {
  id: string;
  n: string;
  d: string;
  p: string;
  o: string;
  off: string;
  lv: string;
  g: string;
  s: string;
  t: string;
  learn: string[];
  plan: [string, string][];
  best: string;
};

/** One trainer from the reference `T` array. */
export type CatalogTrainer = {
  id: string;
  /** Public profile slug, `/trainer/{slug}`. */
  slug: string;
  n: string;
  r: string;
  g: string;
  b: string;
  f: string[];
};

/** One blog post from the reference `P` array. */
export type CatalogPost = {
  id: string;
  n: string;
  c: string;
  m: string;
  g: string;
  s: string;
};

/**
 * Area content block.
 * Shapes follow `blocksHTML`: p, h2, areas, fees, faq, close, tbl.
 */
export type AreaBlock = [string, ...unknown[]];

/** Hub or neighbourhood page from the reference `AREAS` object. */
export type AreaPage = {
  h1: string;
  blocks: AreaBlock[];
};

/**
 * Area card row from the reference `AL` list.
 * `[slug, name, title, kicker, route, blurb]`.
 */
export type AreaCard = [string, string, string, string, string, string];

/** Full course catalog. */
export const COURSES = raw.courses as CatalogCourse[];

/** Trainer roster. */
export const TRAINERS = raw.trainers as CatalogTrainer[];

/** Blog guides. */
export const POSTS = raw.posts as CatalogPost[];

/** Locations hub plus per-area pages. */
export const AREAS = raw.areas as unknown as {
  hub: AreaPage;
  areas: Record<string, AreaPage>;
};

/** Area cards shown on the locations hub. */
export const AREA_LIST = raw.areaList as AreaCard[];

/** Portrait paths already in `/public`. */
export const TRAINER_IMAGE: Record<string, string> = {
  zobayer: "/assets/trainers/zobayer.webp",
  mehedy: "/assets/trainers/mehedy.webp",
  abdullah: "/assets/trainers/nahid.webp",
  motaher: "/assets/trainers/ebon.webp",
};

/** Session photos used on course cards and heroes. */
export const COURSE_IMAGE: Record<string, string> = {
  intermediate: "/assets/courses/3_days.webp",
  professional: "/assets/courses/10_days.webp",
  starter: "/assets/courses/15_days.webp",
  advance: "/assets/courses/22_days.webp",
  food: "/assets/academy/2.webp",
};

/** Shared campus photos. */
export const PHOTO = {
  staff: "/assets/academy/3.webp",
  staff2: "/assets/academy/4.webp",
  lounge: "/assets/academy/1.webp",
  hall: "/assets/academy/5.webp",
  bar: "/assets/academy/6.webp",
  int1: "/assets/academy/7.webp",
  cert: "/assets/cert.jpg",
  badge: "/assets/badge.svg",
} as const;

/** Campus address used on location and contact pages. */
export const ADDRESS =
  "House 34/A, Indira Road, Farmgate, Dhaka-1215 (Kazi & Chitra Square, Lift 5, next to Kutubbag Darbar Sharif)";

/** Opening hours. */
export const HOURS = "Saturday to Friday, 9:00 am to 9:00 pm";

/** Public phone label. */
export const PHONE = "(+880) 1810-545545";

/** WhatsApp deep link. */
export const WHATSAPP = "https://wa.me/8801810545545";

/** Telephone link. */
export const TEL = "tel:+8801810545545";

/** Card palette from the reference `PAL` array. */
export const PAL = [
  "mint",
  "gold",
  "forest",
  "ink",
  "pale",
] as const;

/** Blog category chip colours (`CAT`). */
export const CATEGORY_TONE: Record<string, "gold" | "mint" | "peach" | "lilac"> =
  {
    Guide: "gold",
    Career: "mint",
    Industry: "peach",
    Brewing: "lilac",
  };

/**
 * Finds a record by id, matching reference `find()`.
 *
 * @param list - Catalog rows.
 * @param id - Slug.
 */
export function findById<T extends { id: string }>(
  list: readonly T[],
  id: string,
): T | undefined {
  return list.find((item) => item.id === id);
}

/**
 * Finds a trainer by the public slug.
 *
 * @param list - Trainer rows.
 * @param slug - Profile slug.
 */
export function findBySlug<T extends { slug: string }>(
  list: readonly T[],
  slug: string,
): T | undefined {
  return list.find((item) => item.slug === slug);
}

/** Internal course id -> canonical URL slug (`DSCA new sitemap`). */
export const COURSE_SLUG_MAP: Record<string, string> = {
  intermediate: "barista-intermediate",
  professional: "barista-professional",
  starter: "barista-starter-pack",
  advance: "barista-advance-professional",
  food: "food-safety-management",
};

const COURSE_ID_BY_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(COURSE_SLUG_MAP).map(([id, slug]) => [slug, id]),
);

/**
 * Canonical URL slug for a course id or slug.
 */
export function courseSlug(idOrSlug: string): string {
  return COURSE_SLUG_MAP[idOrSlug] ?? idOrSlug;
}

/**
 * Resolves either a canonical course URL slug or legacy id to the internal course id.
 */
export function courseIdFromSlug(slugOrId: string): string {
  return COURSE_ID_BY_SLUG[slugOrId] ?? slugOrId;
}

/**
 * App path for a course detail page (`/courses/{slug}`).
 */
export function coursePath(idOrSlug: string): string {
  return `/courses/${courseSlug(idOrSlug)}`;
}

/** Internal post id -> canonical URL slug (`DSCA new sitemap`). */
export const POST_SLUG_MAP: Record<string, string> = {
  course: "who-should-choose-barista-course-in-dhaka",
  choose: "how-to-choose-coffee-without-knowing-much",
  growth: "why-coffee-shops-are-growing-fast-in-bangladesh",
  career: "barista-career-guide-bangladesh-cafes-hotels-and-freelancing",
};

const POST_ID_BY_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(POST_SLUG_MAP).map(([id, slug]) => [slug, id]),
);

/**
 * Canonical URL slug for a blog post id or slug.
 */
export function postSlug(idOrSlug: string): string {
  return POST_SLUG_MAP[idOrSlug] ?? idOrSlug;
}

/**
 * Resolves a canonical blog URL slug or legacy id to the internal post id.
 */
export function postIdFromSlug(slugOrId: string): string {
  return POST_ID_BY_SLUG[slugOrId] ?? slugOrId;
}

/**
 * App path for a blog post (`/blog/{slug}`).
 */
export function postPath(idOrSlug: string): string {
  return `/blog/${postSlug(idOrSlug)}`;
}

const LOCATION_SLUG_PREFIX = "barista-course-in-";

/**
 * Canonical URL slug under `/location/` for a neighbourhood id.
 */
export function locationSlug(areaId: string): string {
  return areaId.startsWith(LOCATION_SLUG_PREFIX)
    ? areaId
    : `${LOCATION_SLUG_PREFIX}${areaId}`;
}

/**
 * Extracts the catalog area id from `/location/{slug}` (only canonical prefixed slugs).
 */
export function areaIdFromLocationSlug(slug: string): string | null {
  if (!slug.startsWith(LOCATION_SLUG_PREFIX)) return null;
  const areaId = slug.slice(LOCATION_SLUG_PREFIX.length);
  return Object.hasOwn(AREAS.areas, areaId) ? areaId : null;
}

/**
 * App path for `/location` hub or an individual area page (`/location/barista-course-in-{area}`).
 */
export function locationPath(areaId?: string): string {
  return areaId ? `/location/${locationSlug(areaId)}` : "/location";
}

/**
 * Profile path for a trainer (`/trainers/{slug}`).
 *
 * @param trainer - Record with a public slug.
 * @returns App path.
 */
export function trainerPath(trainer: { slug: string }): string {
  return `/trainers/${trainer.slug}`;
}

/**
 * Decodes basic HTML entities present in imported reference strings.
 */
export function decodeEntities(text: string): string {
  return text.replace(/&amp;/g, "&");
}

/**
 * Turns reference links inside area prose and closers into app routes.
 *
 * @param text - Plain sentence from `AREAS`.
 * @returns Segments with optional internal `href` targets.
 */
export function linkifyParts(
  text: string,
): { text: string; href?: string }[] {
  const clean = decodeEntities(text);

  const rules: [RegExp, string][] = [
    [/(read about our trainers|meet our trainers)/i, "/trainers"],
    [/read (about DSCA)/i, "/about"],
    [/(see (?:all )?the (?:Dhaka )?areas we serve|Dhaka areas we serve|areas we serve)/i, "/location"],
    [
      /(compare every option in the full barista course guide|compare the full barista course guide|compare all barista courses in Dhaka|compare barista courses in Dhaka|barista courses in Dhaka|full barista course guide)/i,
      "/courses",
    ],
    [/\b(Barista Intermediate)\b/, "/courses/barista-intermediate"],
  ];

  let segments: { text: string; href?: string }[] = [{ text: clean }];

  if (/read about our trainers and DSCA/.test(clean)) {
    segments = segments.flatMap((seg) => {
      if (seg.href || !/read about our trainers and DSCA/.test(seg.text)) {
        return [seg];
      }
      const parts = seg.text.split("read about our trainers and DSCA");
      return [
        { text: parts[0] ?? "" },
        { text: "trainers", href: "/trainers" },
        { text: " and " },
        { text: "DSCA", href: "/about" },
        { text: parts[1] ?? "" },
      ];
    });
  }

  for (const [pattern, href] of rules) {
    segments = segments.flatMap((seg) => {
      if (seg.href) return [seg];
      const match = pattern.exec(seg.text);
      if (!match || match.index === undefined) return [seg];
      const label = match[1] ?? match[0];
      const fullIdx = seg.text.indexOf(label, match.index);
      const before = seg.text.slice(0, fullIdx);
      const after = seg.text.slice(fullIdx + label.length);
      return [
        ...(before ? [{ text: before }] : []),
        { text: label, href },
        ...(after ? [{ text: after }] : []),
      ];
    });
  }

  return segments.filter((seg) => seg.text.length > 0);
}
