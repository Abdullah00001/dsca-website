/**
 * @fileoverview Blog Knowledge Hub index route (/blog) with CollectionPage, ItemList, and BreadcrumbList JSON-LD.
 */

import type { Metadata } from "next";
import { BLOG_SEO, BlogView } from "@/features/blog";
import { getPublicBlogListingArticles } from "@/features/blog/lib/blog-public";
import { PHOTO } from "@/libs/catalog";
import { SITE_URL, constructMetadata } from "@/libs/seo";

export const dynamic = "force-dynamic";

const CANONICAL = `${SITE_URL}/blog`;

export const metadata: Metadata = constructMetadata({
  title: BLOG_SEO.title,
  description: BLOG_SEO.description,
  image: `${SITE_URL}${PHOTO.lounge}`,
  canonicalUrl: CANONICAL,
});

/**
 * Blog listing — published SQLite posts from admin.
 */
export default async function BlogPage() {
  const { featured, articles, topics } = await getPublicBlogListingArticles();
  const listItems = articles;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${CANONICAL}#webpage`,
        url: CANONICAL,
        name: BLOG_SEO.title,
        description: BLOG_SEO.description,
        about: { "@id": `${SITE_URL}/#organization` },
        mainEntity: {
          "@type": "ItemList",
          name: "The DSCA Coffee Knowledge Hub Articles",
          itemListElement: listItems.map((article, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${SITE_URL}/blog/${article.slug}`,
            name: article.title,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: CANONICAL },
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
      <BlogView featured={featured} articles={articles} topics={topics} />
    </>
  );
}
