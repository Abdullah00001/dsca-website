/**
 * @fileoverview SEO Library
 * @module libs/seo
 */

import type { Metadata } from "next";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://dsca.com.bd";
export const SITE_NAME = "Dhaka Specialty Coffee Academy (DSCA)";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/academy/6.webp`;

export function constructMetadata({
  title,
  description,
  image = DEFAULT_OG_IMAGE,
  canonicalUrl,
}: {
  title: string;
  description: string;
  image?: string;
  canonicalUrl?: string;
}): Metadata {
  return {
    title,
    description,
    metadataBase: new URL(SITE_URL),
    alternates: canonicalUrl ? { canonical: canonicalUrl } : undefined,
    openGraph: {
      title,
      description,
      url: canonicalUrl || SITE_URL,
      siteName: SITE_NAME,
      locale: "en_BD",
      type: "website",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function getOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "@id": `${SITE_URL}/#organization`,
    name: "Dhaka Specialty Coffee Academy",
    alternateName: "DSCA",
    url: SITE_URL,
    logo: `${SITE_URL}/assets/logo.svg`,
    image: `${SITE_URL}/assets/academy/6.webp`,
    description:
      "ISO 9001:2015 certified barista training institute in Farmgate, Dhaka. Real commercial espresso machines, small batches, and hands-on café workflow training.",
    telephone: "+880 1810-545545",
    email: "dhakaspecialitycoffeeacademy@gmail.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "House 34/A, Indira Road, Kazi & Chitra Square, Lift 5",
      addressLocality: "Farmgate, Dhaka",
      postalCode: "1215",
      addressCountry: "BD",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: "23.7584",
      longitude: "90.3854",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Saturday",
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
        ],
        opens: "09:00",
        closes: "19:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Friday",
        opens: "15:00",
        closes: "19:00",
      },
    ],
    sameAs: [
      "https://www.facebook.com/dhakaspecialitycoffeeacademy",
      "https://www.instagram.com/dhakaspecialitycoffeeccademy/",
      "https://www.youtube.com/@DhakaSpecialityCoffeeAcademy",
      "https://www.tiktok.com/@dhakaspecialitycoffee",
    ],
  };
}

export function getCourseJsonLd({
  name,
  description,
  price,
  duration,
  id,
}: {
  name: string;
  description: string;
  price: string;
  duration: string;
  id: string;
}) {
  const numericPrice = price.replace(/[^0-9]/g, "") || "4158";

  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name,
    description,
    provider: {
      "@type": "EducationalOrganization",
      name: "Dhaka Specialty Coffee Academy",
      sameAs: SITE_URL,
    },
    url: `${SITE_URL}/courses/${id}`,
    timeRequired: duration,
    offers: {
      "@type": "Offer",
      price: numericPrice,
      priceCurrency: "BDT",
      category: "Barista Training",
    },
  };
}

export function getArticleJsonLd({
  title,
  excerpt,
  author,
  publishedDate,
  slug,
  image = DEFAULT_OG_IMAGE,
}: {
  title: string;
  excerpt: string;
  author: string;
  publishedDate: string;
  slug: string;
  image?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: excerpt,
    author: {
      "@type": "Person",
      name: author,
    },
    publisher: {
      "@type": "EducationalOrganization",
      name: "Dhaka Specialty Coffee Academy",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/assets/logo.svg`,
      },
    },
    datePublished: publishedDate,
    mainEntityOfPage: `${SITE_URL}/blog/${slug}`,
    image,
  };
}

