/**
 * @fileoverview Client-safe blog author types (no DB / server-only imports).
 * @module features/blog/lib/blog-author-types
 */

export type BlogAuthor = {
  id: string;
  slug: string;
  name: string;
  role: string;
  image: string;
};
