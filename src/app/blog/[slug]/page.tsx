/**
 * @fileoverview Blog article route (/blog/[slug]) with Article and BreadcrumbList JSON-LD.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostView } from "@/features/blog";
import {
  getPublicBlogArticles,
  listPublicBlogSlugs,
  resolvePublicBlogArticle,
} from "@/features/blog/lib/blog-public";
import { SITE_URL, constructMetadata, getArticleJsonLd } from "@/libs/seo";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

/**
 * Prebuilds published SQLite slugs; newer posts still resolve at runtime.
 */
export async function generateStaticParams() {
  const slugs = await listPublicBlogSlugs();
  return slugs.map((slug) => ({ slug }));
}

/**
 * Article metadata with self-referencing canonical URL.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await resolvePublicBlogArticle(slug);
  if (!article) return {};

  const image = article.image.startsWith("http")
    ? article.image
    : `${SITE_URL}${article.image}`;

  return constructMetadata({
    title: `${article.title} | DSCA`,
    description: article.excerpt,
    image,
    canonicalUrl: `${SITE_URL}/blog/${article.slug}`,
  });
}

/**
 * Guide article — admin-published SQLite post.
 */
export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await resolvePublicBlogArticle(slug);
  if (!article) notFound();

  const relatedArticles = (await getPublicBlogArticles()).filter(
    (item) => item.slug !== article.slug,
  );

  const image = article.image.startsWith("http")
    ? article.image
    : `${SITE_URL}${article.image}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      getArticleJsonLd({
        title: article.title,
        excerpt: article.excerpt,
        author: article.authorName || "Abdullah Al Nahid",
        publishedDate: article.isoDate,
        slug: article.slug,
        image,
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
      <PostView article={article} relatedArticles={relatedArticles} />
    </>
  );
}
