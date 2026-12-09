/**
 * @fileoverview Build/merge TrainerDetail from the simple admin form fields.
 * @module features/trainers/lib/default-trainer-profile
 */

import type { TrainerDetail } from "@/features/trainers/types/trainer-detail";
import { PHOTO } from "@/libs/catalog";

export type SimpleTrainerFields = {
  slug: string;
  name: string;
  role: string;
  pageTitle: string;
  /** Exact substring of page title that gets the gold italic highlight. */
  titleHighlight: string;
  shortDescription: string;
  fullDescription: string;
  faq: readonly { question: string; answer: string }[];
};

/** Rough plain-text fallback for SEO/meta when body is Markdown. */
function markdownToPlainParts(body: string): TrainerDetail["intro"]["parts"] {
  const plain = body
    .replace(/\r\n/g, "\n")
    .replace(/!\[[^\]]*]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_`>~-]+/g, "");
  const blocks = plain
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
  if (blocks.length === 0) {
    return [[{ text: "" }]];
  }
  return blocks.map((block) => [{ text: block }]);
}

/**
 * Builds a TrainerDetail document from the simplified admin fields.
 * Preserves visit/related scaffolding from `base` when editing.
 */
export function buildTrainerProfileFromSimple(
  fields: SimpleTrainerFields,
  base?: TrainerDetail | null,
): TrainerDetail {
  const first = fields.name.split(" ")[0] || fields.name;
  const heroTitle =
    fields.pageTitle.trim().replace(/\s*\|\s*DSCA\s*$/i, "") ||
    `${fields.name}, ${fields.role}`;
  const metaTitle = /\|/.test(fields.pageTitle.trim())
    ? fields.pageTitle.trim()
    : `${heroTitle} | DSCA`;
  const short =
    fields.shortDescription.trim() ||
    `${fields.name} trains at DSCA Farmgate.`;
  const full = fields.fullDescription.trim() || short;
  const faqItems = fields.faq
    .map((item) => [item.question.trim(), item.answer.trim()] as [string, string])
    .filter(([q, a]) => q && a);
  const requestedHighlight = fields.titleHighlight.trim();
  const accent =
    requestedHighlight && heroTitle.includes(requestedHighlight)
      ? requestedHighlight
      : "";

  const fallback: TrainerDetail = {
    slug: fields.slug,
    meta: {
      title: metaTitle,
      description: short.slice(0, 160),
    },
    hero: {
      crumbs: [
        { label: "Home", href: "/" },
        { label: "Trainers", href: "/trainers" },
        { label: fields.name },
      ],
      role: fields.role,
      title: heroTitle,
      accent,
      sub: short,
      cta: { label: "Book a Visit", href: "/contact" },
    },
    bodyMarkdown: full,
    intro: {
      title: `Who is ${fields.name} at DSCA?`,
      parts: markdownToPlainParts(full),
    },
    visit: {
      title: `Learn from ${first}`,
      body: "Visit the academy, see the training floor, and ask about courses.",
      addressLabel: "Address",
      address: "House 34/A, Indira Road, Farmgate, Dhaka-1215",
      hoursLabel: "Hours",
      hours: "Saturday to Friday, 9:00 am to 9:00 pm",
      phoneLabel: "Phone",
      phone: "(+880) 181054-5545",
      phoneHref: "tel:+8801810545545",
      cta: { label: "Book a Visit", href: "/contact" },
      links: [
        { label: "See training gallery", href: "/gallery" },
        { label: "View all trainers", href: "/trainers" },
      ],
    },
    faq: {
      title: "Frequently asked questions",
      items: faqItems,
    },
    related: {
      title: "Related trainers",
      cta: { label: "View all trainers", href: "/trainers" },
      roles: {},
    },
    schema: {
      jobTitle: fields.role || "Trainer",
      knowsAbout: ["Barista training"],
    },
    media: {
      src: PHOTO.lounge,
      alt: "Training floor at Dhaka Specialty Coffee Academy",
    },
  };

  if (!base) return fallback;

  return {
    ...base,
    ...fallback,
    bodyMarkdown: full,
    visit: base.visit ?? fallback.visit,
    related: base.related ?? fallback.related,
    media: base.media ?? fallback.media,
    stats: base.stats,
    teaches: base.teaches,
    audience: base.audience,
    quote: base.quote,
    schema: {
      ...base.schema,
      jobTitle: fields.role || base.schema.jobTitle,
    },
    faq: {
      title: base.faq?.title || "Frequently asked questions",
      items: faqItems,
    },
  };
}

export {
  composeTrainerBodyMarkdown,
  introPartsToText,
  trainerBodyMarkdown,
} from "@/features/trainers/lib/trainer-body-markdown";

