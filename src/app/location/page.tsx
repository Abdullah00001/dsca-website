/**
 * @fileoverview Location hub (/location) with Metadata, BreadcrumbList, ItemList, and FAQPage JSON-LD.
 */

import type { Metadata } from "next";
import { LocationsView, LOCATIONS_HUB_SEO } from "@/features/locations";
import { AREAS, AREA_LIST, decodeEntities, locationPath } from "@/libs/catalog";
import { SITE_URL, constructMetadata } from "@/libs/seo";

const HUB_CANONICAL = `${SITE_URL}${locationPath()}`;

export const metadata: Metadata = constructMetadata({
  title: LOCATIONS_HUB_SEO.title,
  description: LOCATIONS_HUB_SEO.description,
  canonicalUrl: HUB_CANONICAL,
});

/**
 * Location hub.
 *
 * @returns Areas hub view and structured data.
 */
export default function LocationHubPage() {
  const faqBlock = AREAS.hub.blocks.find((block) => block[0] === "faq");
  const faqItems = Array.isArray(faqBlock?.[2])
    ? (faqBlock[2] as [string, string][]).map(([q, a]) => [
        decodeEntities(q),
        decodeEntities(a),
      ])
    : [];

  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebPage",
      "@id": `${HUB_CANONICAL}#webpage`,
      url: HUB_CANONICAL,
      name: LOCATIONS_HUB_SEO.title,
      description: LOCATIONS_HUB_SEO.description,
      about: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        {
          "@type": "ListItem",
          position: 2,
          name: "Barista Course in Dhaka: Areas We Serve",
          item: HUB_CANONICAL,
        },
      ],
    },
    {
      "@type": "ItemList",
      name: "Dhaka areas served by DSCA",
      itemListElement: AREA_LIST.map((area, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: decodeEntities(AREAS.areas[area[0]]?.h1 ?? area[2]),
        url: `${SITE_URL}${locationPath(area[0])}`,
      })),
    },
  ];

  if (faqItems.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqItems.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": graph,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LocationsView page={AREAS.hub} />
    </>
  );
}

