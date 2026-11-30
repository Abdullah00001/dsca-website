/**
 * @fileoverview About DSCA.
 */

import type { Metadata } from "next";
import { AboutView } from "@/features/about";
import { ABOUT_FAQ_CONTENT } from "@/features/about/lib/faq-content";
import { SITE_URL, constructMetadata } from "@/libs/seo";

export const metadata: Metadata = constructMetadata({
  title: "About DSCA | ISO 9001:2015 Barista Academy in Dhaka",
  description:
    "Dhaka Specialty Coffee Academy trains baristas in Farmgate with real equipment, small batches and job placement support. ISO 9001:2015 certified.",
  canonicalUrl: `${SITE_URL}/about`,
});

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: ABOUT_FAQ_CONTENT.items.map(([question, answer]) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "About", item: `${SITE_URL}/about` },
  ],
};

/**
 * About page.
 *
 * @returns About view.
 */
export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <AboutView />
    </>
  );
}
