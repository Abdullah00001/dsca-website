/**
 * @fileoverview Neighbourhood page with SEO metadata, BreadcrumbList, and FAQPage JSON-LD.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AREA_SEO, LocationsView } from "@/features/locations";
import { AREAS, AREA_LIST, decodeEntities } from "@/libs/catalog";
import { SITE_URL, constructMetadata } from "@/libs/seo";

/**
 * Prebuilds one page per area.
 *
 * @returns Static params.
 */
export function generateStaticParams() {
  return AREA_LIST.map((area) => ({ slug: area[0] }));
}

/**
 * Area metadata with canonical URL and optimized title/description.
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
  const page = AREAS.areas[slug];
  const name = AREA_LIST.find((area) => area[0] === slug)?.[1];
  if (!page || !name) return {};

  const seo = AREA_SEO[slug];
  const title = seo?.title ?? `${decodeEntities(page.h1)} | DSCA`;
  const description =
    seo?.description ?? decodeEntities(String(page.blocks[0]?.[1] ?? ""));

  return constructMetadata({
    title,
    description,
    canonicalUrl: `${SITE_URL}/locations/${slug}`,
  });
}

/**
 * Neighbourhood page with BreadcrumbList and FAQPage schema.
 *
 * @param props - Route params.
 * @returns Area view and structured data.
 */
export default async function LocationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = AREAS.areas[slug];
  const name = AREA_LIST.find((area) => area[0] === slug)?.[1];
  if (!page || !name) notFound();

  const canonical = `${SITE_URL}/locations/${slug}`;
  const seo = AREA_SEO[slug];
  const pageTitle = decodeEntities(page.h1);

  const faqBlock = page.blocks.find((block) => block[0] === "faq");
  const faqItems = Array.isArray(faqBlock?.[2])
    ? (faqBlock[2] as [string, string][]).map(([q, a]) => [
        decodeEntities(q),
        decodeEntities(a),
      ])
    : [];

  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebPage",
      "@id": `${canonical}#webpage`,
      url: canonical,
      name: seo?.title ?? pageTitle,
      description:
        seo?.description ?? decodeEntities(String(page.blocks[0]?.[1] ?? "")),
      about: { "@id": `${SITE_URL}/#organization` },
      isPartOf: { "@id": `${SITE_URL}/locations#webpage` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        {
          "@type": "ListItem",
          position: 2,
          name: "Barista Course in Dhaka: Areas We Serve",
          item: `${SITE_URL}/locations`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: pageTitle,
          item: canonical,
        },
      ],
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
      <LocationsView page={page} name={name} slug={slug} />
    </>
  );
}
