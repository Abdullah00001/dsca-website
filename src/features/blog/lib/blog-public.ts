/**
 * @fileoverview Public blog reads from local SQLite published posts only.
 * @module features/blog/lib/blog-public
 */

import "server-only";

import {
  BLOG_TOPICS,
  type BlogArticle,
  type BlogTopic,
} from "@/features/blog/lib/blog-content";
import { resolveBlogAuthor } from "@/features/blog/lib/blog-author";
import { formatBlogDisplayDate } from "@/features/blog/lib/blog-body";
import { PHOTO } from "@/libs/catalog";
import {
  getPublishedBlogPostBySlug,
  isBlogDbConfigured,
  listBlogCategories,
  listPublishedBlogPosts,
  type BlogCategoryRecord,
  type BlogPostRecord,
} from "@/libs/db/blog";

function postToArticle(post: BlogPostRecord): BlogArticle {
  const isoDate = post.isoDate || post.createdAt.slice(0, 10);
  const image = post.image.trim() || PHOTO.lounge;
  const keywords = post.keywords
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const author = resolveBlogAuthor(post.authorTrainerId);

  return {
    slug: post.slug,
    topicId: post.categorySlug,
    category: post.categoryLabel,
    title: post.title,
    excerpt: post.excerpt,
    date: formatBlogDisplayDate(isoDate) || isoDate,
    isoDate,
    readTime: post.readTime || "5 min",
    image,
    imageAlt: post.imageAlt || post.title,
    featured: post.featured,
    languages: ["en"],
    keywords,
    bodyMarkdown: post.body,
    authorTrainerId: author.id,
    authorName: author.name,
    authorRole: author.role,
    authorImage: author.image,
    authorSlug: author.slug,
  };
}

function categoryToTopic(category: BlogCategoryRecord): BlogTopic {
  return {
    id: category.slug,
    label: category.label,
    description: category.description,
    badgeTone: category.badgeTone,
  };
}

async function safePublishedPosts(): Promise<BlogPostRecord[]> {
  if (!isBlogDbConfigured()) return [];
  try {
    return await listPublishedBlogPosts();
  } catch (err) {
    console.error("[blog-public] listPublishedBlogPosts failed", err);
    return [];
  }
}

async function safeCategories(): Promise<BlogCategoryRecord[]> {
  if (!isBlogDbConfigured()) return [];
  try {
    return await listBlogCategories();
  } catch {
    return [];
  }
}

/**
 * Topics for public filters: DB categories when available, else static deck.
 */
export async function getPublicBlogTopics(): Promise<readonly BlogTopic[]> {
  const categories = await safeCategories();
  if (categories.length === 0) return BLOG_TOPICS;
  return categories.map(categoryToTopic);
}

/**
 * All public articles from published SQLite posts (newest first).
 */
export async function getPublicBlogArticles(): Promise<BlogArticle[]> {
  const dbPosts = await safePublishedPosts();
  return dbPosts
    .map(postToArticle)
    .sort((a, b) => b.isoDate.localeCompare(a.isoDate));
}

/**
 * Listing + featured hero. Grid keeps every published post (featured may
 * appear both in the hero and in Latest Guides so a single post is not hidden).
 */
export async function getPublicBlogListingArticles(): Promise<{
  featured: BlogArticle | null;
  articles: BlogArticle[];
  topics: readonly BlogTopic[];
}> {
  const [articles, topics] = await Promise.all([
    getPublicBlogArticles(),
    getPublicBlogTopics(),
  ]);

  if (articles.length === 0) {
    return { featured: null, articles: [], topics };
  }

  const featured =
    articles.find((article) => article.featured) ?? articles[0] ?? null;

  return { featured, articles, topics };
}

/**
 * Resolves one public article from published SQLite posts.
 */
export async function resolvePublicBlogArticle(
  slug: string,
): Promise<BlogArticle | undefined> {
  const cleanSlug = decodeURIComponent(slug);

  if (!isBlogDbConfigured()) return undefined;

  try {
    const dbPost = await getPublishedBlogPostBySlug(cleanSlug);
    if (dbPost) return postToArticle(dbPost);
  } catch {
    return undefined;
  }

  return undefined;
}

/**
 * Slugs for sitemap / generateStaticParams (published SQLite posts only).
 */
export async function listPublicBlogSlugs(): Promise<string[]> {
  return (await safePublishedPosts()).map((post) => post.slug);
}
