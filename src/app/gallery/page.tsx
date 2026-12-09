/**
 * @fileoverview Academy gallery route (/gallery) with CollectionPage, ImageGallery, and BreadcrumbList JSON-LD.
 */

import type { Metadata } from "next";
import { GALLERY_SEO, GalleryView } from "@/features/gallery";
import { getPublicGallery } from "@/features/gallery/lib/gallery-public";
import { PHOTO } from "@/libs/catalog";
import { SITE_URL, constructMetadata } from "@/libs/seo";

export const dynamic = "force-dynamic";

const CANONICAL = `${SITE_URL}/gallery`;

export const metadata: Metadata = constructMetadata({
  title: GALLERY_SEO.title,
  description: GALLERY_SEO.description,
  image: `${SITE_URL}${PHOTO.hall}`,
  canonicalUrl: CANONICAL,
});

/**
 * Gallery page.
 *
 * @returns Gallery view and structured data.
 */
export default async function GalleryPage() {
  const gallery = await getPublicGallery();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${CANONICAL}#webpage`,
        url: CANONICAL,
        name: GALLERY_SEO.title,
        description: GALLERY_SEO.description,
        about: { "@id": `${SITE_URL}/#organization` },
        mainEntity: {
          "@type": "ImageGallery",
          name: "DSCA Barista Training Gallery",
          associatedMedia: gallery.shots.map((shot) => ({
            "@type": "ImageObject",
            contentUrl: shot.src.startsWith("http")
              ? shot.src
              : `${SITE_URL}${shot.src}`,
            name: shot.caption,
            caption: shot.caption,
            description: shot.alt,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Gallery",
            item: CANONICAL,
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
      <GalleryView
        filters={gallery.filters}
        chapters={gallery.chapters}
        shots={gallery.shots}
      />
    </>
  );
}
