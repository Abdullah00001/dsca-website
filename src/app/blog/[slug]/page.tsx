/**
 * @fileoverview Blog article route.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostView } from "@/features/blog";
import { POSTS, findById, postIdFromSlug, postPath, postSlug } from "@/libs/catalog";
import { SITE_URL, constructMetadata } from "@/libs/seo";

/**
 * Prebuilds one page per guide using canonical blog slugs.
 *
 * @returns Static params.
 */
export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: postSlug(post.id) }));
}

/**
 * Article metadata with self-referencing canonical URL.
 *
 * @param props - Route params.
 * @returns Metadata.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = findById(POSTS, postIdFromSlug(slug));
  if (!post) return {};

  return constructMetadata({
    title: `${post.n} | DSCA`,
    description: post.s,
    canonicalUrl: `${SITE_URL}${postPath(post.id)}`,
  });
}

/**
 * Guide article.
 *
 * @param props - Route params.
 * @returns Article.
 */
export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = findById(POSTS, postIdFromSlug(slug));
  if (!post) notFound();
  return <PostView post={post} />;
}
