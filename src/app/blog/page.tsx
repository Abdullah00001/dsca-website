/**
 * @fileoverview Blog Knowledge Hub index route (/blog) with CollectionPage, ItemList, and BreadcrumbList JSON-LD.
 */

import type { Metadata } from "next";
import {
  ALL_PILLAR_ARTICLES,
  BLOG_SEO,
  BlogView,
} from "@/features/blog";
import { PHOTO } from "@/libs/catalog";
import { SITE_URL, constructMetadata } from "@/libs/seo";

const CANONICAL = `${SITE_URL}/blog`;

export const metadata: Metadata = constructMetadata({
  title: BLOG_SEO.title,
  description: BLOG_SEO.description,
  image: `${SITE_URL}${PHOTO.lounge}`,
  canonicalUrl: CANONICAL,
});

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
        itemListElement: ALL_PILLAR_ARTICLES.map((article, index) => ({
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

/**
 * Blog listing.
 *
 * @returns Blog pillar page and structured data.
 */
export default function BlogPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BlogView />
    </>
  );
}
