/**
 * @fileoverview Copy deck, topics, articles, and schema helpers for `/blog`.
 * @module features/blog/lib/blog-content
 */

import { PHOTO } from "@/libs/catalog";
import type { PageCtaContent } from "@/libs/page-cta";

export const BLOG_SEO = {
  title: "Coffee Knowledge Hub: Guides & Barista Tips | DSCA",
  description:
    "Brewing guides, espresso basics, latte art tips and barista career advice from the trainers at Dhaka Specialty Coffee Academy.",
} as const;

export const BLOG_HERO = {
  eyebrow: "Coffee Knowledge",
  titleBefore: "The DSCA Coffee",
  titleAccent: "Knowledge Hub",
  subhead:
    "Practical guides on brewing, espresso, latte art and barista careers, written by the trainers and specialists at DSCA.",
  searchPlaceholder: 'Search guides, e.g. "espresso" or "latte art"',
  primaryCta: {
    label: "Explore Barista Courses",
    href: "/courses",
  },
  photo: PHOTO.lounge,
  photoAlt: "DSCA barista trainers preparing espresso in the Farmgate coffee lab",
} as const;

/** Filter chip id — `"all"` or a category slug (static deck or Neon). */
export type BlogTopicId = "all" | (string & {});

export interface BlogTopic {
  id: string;
  label: string;
  description: string;
  /** Category accent as `#rrggbb` (legacy names mapped on read from DB). */
  badgeTone: string;
}

export const BLOG_TOPICS: readonly BlogTopic[] = [
  {
    id: "brewing-methods",
    label: "Brewing Methods",
    description: "Pour-over, French press, AeroPress and moka pot, step by step.",
    badgeTone: "#d4c4f0",
  },
  {
    id: "espresso-basics",
    label: "Espresso Basics",
    description: "Dose, grind, extraction and how to fix a bad shot.",
    badgeTone: "#f2b84a",
  },
  {
    id: "latte-art-and-milk",
    label: "Latte Art and Milk",
    description: "Steaming, texture and the first pours.",
    badgeTone: "#f5c4a8",
  },
  {
    id: "coffee-beans-and-origins",
    label: "Coffee Beans and Origins",
    description: "Arabica, robusta, roast levels and how to choose.",
    badgeTone: "#c9efd9",
  },
  {
    id: "barista-careers",
    label: "Barista Careers",
    description: "Jobs, skills and certificates in Bangladesh and abroad.",
    badgeTone: "#f2b84a",
  },
  {
    id: "cafe-operations",
    label: "Cafe Operations",
    description: "Running a bar, costs and service basics.",
    badgeTone: "#c9efd9",
  },
  {
    id: "equipment",
    label: "Equipment",
    description: "Grinders, machines and tools worth buying.",
    badgeTone: "#f5c4a8",
  },
  {
    id: "dhaka-coffee-guide",
    label: "Dhaka Coffee Guide",
    description: "Cafes, roasters and local coffee culture.",
    badgeTone: "#d4c4f0",
  },
];

export type BlogLanguage = "en" | "bn";
export type BlogLanguageFilter = "all" | BlogLanguage;

export interface BlogArticle {
  /** URL slug under `/blog/{slug}`. */
  slug: string;
  /** Optional mapping back to `POSTS` catalog id (`choose`, `course`, `growth`, `career`, etc.). */
  catalogId?: string;
  topicId: string;
  category: string;
  title: string;
  excerpt: string;
  date: string;
  isoDate: string;
  readTime: string;
  image: string;
  imageAlt: string;
  featured?: boolean;
  /** Available editions. Cards with `["en", "bn"]` appear under English, Bengali, and All. */
  languages: readonly BlogLanguage[];
  bnTitle?: string;
  bnCategory?: string;
  bnExcerpt?: string;
  bnReadTime?: string;
  keywords: readonly string[];
  sections?: readonly {
    heading: string;
    paragraphs: readonly string[];
  }[];
  /** Admin-authored Markdown body (Neon posts). Takes priority over `sections`. */
  bodyMarkdown?: string;
  /** Written by — catalog trainer id. */
  authorTrainerId?: string;
  authorName?: string;
  authorRole?: string;
  authorImage?: string;
  authorSlug?: string;
}

/** Empty — public posts come from SQLite admin only. */
export const FEATURED_ARTICLE: BlogArticle | null = null;

/** Empty — public posts come from SQLite admin only. */
export const BLOG_ARTICLES: readonly BlogArticle[] = [];

/** @deprecated Prefer `getPublicBlogArticles`. Kept empty for type-compat. */
export const ALL_PILLAR_ARTICLES: readonly BlogArticle[] = [];

export const BLOG_PAGE_CTA: PageCtaContent = {
  eyebrow: "Start Behind the Machine",
  titleBefore: "Explore DSCA",
  titleAccent: "Barista Courses",
  body: "Turn coffee theory into muscle memory in batches of 5 to 6 students on Indira Road, Farmgate. From 3-day foundations to 22-day advance career training.",
  cta: {
    label: "Explore Barista Courses",
    href: "/courses",
  },
  secondary: {
    label: "Book a Campus Visit",
    href: "/contact",
  },
};

/**
 * @deprecated Static pillar articles removed — use `resolvePublicBlogArticle`.
 */
export function resolveBlogArticle(
  _slug: string,
): BlogArticle | undefined {
  return undefined;
}

/**
 * @deprecated Prefer `listPublicBlogSlugs` (Neon published posts).
 */
export function listAllBlogSlugs(): string[] {
  return [];
}

