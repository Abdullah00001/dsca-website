/**
 * @fileoverview Home blog band synced from the central `/blog` articles catalog.
 * @module features/home/lib/blog-content
 */

import type { BlogArticle } from "@/features/blog/lib/blog-content";

/**
 * One guide card shown in the Home guides band (synced from `/blog` articles).
 */
export interface BlogPost {
  /** Route slug under `/blog`. */
  id: string;
  /** Card title. */
  title: string;
  /** Category label on the cover. */
  category: string;
  /** Reading time, already including the unit word. */
  minutes: string;
  /** Publish date label. */
  date: string;
  /** Excerpt under the title. */
  excerpt: string;
  /** Cover photo path. */
  image: string;
  /** Cover image alt text. */
  alt: string;
}

/**
 * Maps public blog articles into the home band card shape.
 */
export function mapHomeBlogPosts(
  articles: readonly BlogArticle[],
  limit = 3,
): BlogPost[] {
  return articles.slice(0, limit).map((article) => ({
    id: article.slug,
    title: article.title,
    category: article.category,
    minutes: article.readTime,
    date: article.date,
    excerpt: article.excerpt,
    image: article.image,
    alt: article.imageAlt,
  }));
}

/**
 * “Free Barista Guides” — header copy and top three articles synced with `/blog`.
 */
export const BLOG_CONTENT = {
  eyebrow: "Coffee Knowledge",
  titleBefore: "Free Barista Guides, Coffee Tips and",
  titleAccent: "Industry Insights",
  lead: "Choosing between courses, or just starting out? Our free guides cover how to pick coffee beans, how to get your first barista job, and what a barista career in Bangladesh looks like. Written by the instructors who teach you.",
  allHref: "/blog",
  allLabel: "All guides",
  /** Filled at render from SQLite via `HomeView` + `mapHomeBlogPosts`. */
  posts: [] as BlogPost[],
} as const;
