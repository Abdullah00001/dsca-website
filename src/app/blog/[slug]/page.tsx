/**
 * @fileoverview Blog article route (/blog/[slug]) with Article and BreadcrumbList JSON-LD.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  PostView,
  listAllBlogSlugs,
  resolveBlogArticle,
} from "@/features/blog";
import { POSTS, findById, postIdFromSlug } from "@/libs/catalog";
import { SITE_URL, constructMetadata, getArticleJsonLd } from "@/libs/seo";

/**
 * Prebuilds one page per guide using canonical blog slugs.
 *
 * @returns Static params.
 */
export function generateStaticParams() {
  return listAllBlogSlugs().map((slug) => ({ slug }));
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
  const catalogPost = findById(POSTS, postIdFromSlug(slug));
  const article = resolveBlogArticle(slug, catalogPost);
  if (!article) return {};

  return constructMetadata({
    title: `${article.title} | DSCA`,
    description: article.excerpt,
    image: `${SITE_URL}${article.image}`,
    canonicalUrl: `${SITE_URL}/blog/${article.slug}`,
  });
}

/**
 * Guide article.
 *
 * @param props - Route params.
 * @returns Article with structured data.
 */
export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const catalogPost = findById(POSTS, postIdFromSlug(slug));
  const article = resolveBlogArticle(slug, catalogPost);
  if (!article) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      getArticleJsonLd({
        title: article.title,
        excerpt: article.excerpt,
        author: "Abdullah Al Nahid",
        publishedDate: article.isoDate,
        slug: article.slug,
        image: `${SITE_URL}${article.image}`,
      }),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
          {
            "@type": "ListItem",
            position: 3,
            name: article.title,
            item: `${SITE_URL}/blog/${article.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PostView article={article} />
    </>
  );
}
