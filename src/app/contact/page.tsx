/**
 * @fileoverview Contact DSCA.
 */

import type { Metadata } from "next";
import { ContactView } from "@/features/contact";
import { CONTACT_FAQ_CONTENT } from "@/features/contact/lib/faq-content";
import { CONTACT_MAP_CONTENT } from "@/features/contact/lib/map-content";
import { SITE_URL, constructMetadata } from "@/libs/seo";

export const metadata: Metadata = constructMetadata({
  title: "Contact DSCA | Barista Course Enquiries in Dhaka",
  description:
    "Call, WhatsApp or visit Dhaka Specialty Coffee Academy in Farmgate. Ask about barista courses, fees and the next batch. Open Saturday to Friday.",
  canonicalUrl: `${SITE_URL}/contact`,
});

const contactJsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Contact DSCA",
  url: `${SITE_URL}/contact`,
  mainEntity: {
    "@type": "EducationalOrganization",
    name: "Dhaka Specialty Coffee Academy",
    url: SITE_URL,
    email: "info@dsca.com.bd",
    telephone: "+8801810545545",
    address: {
      "@type": "PostalAddress",
      streetAddress: CONTACT_MAP_CONTENT.address,
      addressLocality: "Dhaka",
      postalCode: "1215",
      addressCountry: "BD",
    },
  },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Contact", item: `${SITE_URL}/contact` },
  ],
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: CONTACT_FAQ_CONTENT.items.map(([question, answer]) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

/**
 * Contact page.
 *
 * @returns Contact view.
 */
export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <ContactView />
    </>
  );
}
