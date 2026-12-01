/**
 * @fileoverview Certificate verification route (/certificate).
 */

import type { Metadata } from "next";
import { CertificateView } from "@/features/certificate";
import { SITE_URL, constructMetadata } from "@/libs/seo";

export const metadata: Metadata = constructMetadata({
  title: "Verify a DSCA Certificate | DSCA",
  description:
    "Enter the certificate number printed on a DSCA certificate to confirm it is genuine.",
  canonicalUrl: `${SITE_URL}/certificate`,
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/certificate#webpage`,
      url: `${SITE_URL}/certificate`,
      name: "Verify a DSCA Certificate",
      description:
        "Enter the certificate number printed on a DSCA certificate to confirm it is genuine.",
      about: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        {
          "@type": "ListItem",
          position: 2,
          name: "Verify a DSCA Certificate",
          item: `${SITE_URL}/certificate`,
        },
      ],
    },
  ],
};

/**
 * Certificate lookup page.
 *
 * @returns Certificate verification view and structured data.
 */
export default function CertificatePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CertificateView />
    </>
  );
}
