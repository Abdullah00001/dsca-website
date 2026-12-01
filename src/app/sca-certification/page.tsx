/**
 * @fileoverview SCA Certification landing page (/sca-certification).
 */

import type { Metadata } from "next";
import { SCA_FAQS, SCA_SEO, ScaView } from "@/features/sca-certification";
import { PHOTO } from "@/libs/catalog";
import { SITE_URL, constructMetadata } from "@/libs/seo";

const CANONICAL = `${SITE_URL}/sca-certification`;

export const metadata: Metadata = constructMetadata({
  title: SCA_SEO.title,
  description: SCA_SEO.description,
  image: `${SITE_URL}${PHOTO.bar}`,
  canonicalUrl: CANONICAL,
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${CANONICAL}#webpage`,
      url: CANONICAL,
      name: SCA_SEO.title,
      description: SCA_SEO.description,
      about: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        {
          "@type": "ListItem",
          position: 2,
          name: "SCA Certification",
          item: CANONICAL,
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: SCA_FAQS.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ],
};

/**
 * SCA Certification landing page.
 *
 * @returns SCA certification view and JSON-LD.
 */
export default function ScaCertificationPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ScaView />
    </>
  );
}

