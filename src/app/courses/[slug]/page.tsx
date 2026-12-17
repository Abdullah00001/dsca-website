/**
 * @fileoverview Course detail route.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseView } from "@/features/courses";
import { getCourseDetail, listCourseDetailSlugs } from "@/features/courses/services/courses.service";
import { COURSE_IMAGE, COURSES, coursePath, findById } from "@/libs/catalog";
import { SITE_URL, constructMetadata } from "@/libs/seo";

/**
 * Prebuilds one page per published course document.
 *
 * @returns Static params.
 */
export function generateStaticParams() {
  return listCourseDetailSlugs().map((slug) => ({ slug }));
}

/**
 * Course metadata from the same document the page renders.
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
  const detail = getCourseDetail(slug);
  if (!detail) return {};
  const image = COURSE_IMAGE[detail.slug];

  return constructMetadata({
    title: detail.meta.title,
    description: detail.meta.description,
    image: image ? `${SITE_URL}${image}` : undefined,
    canonicalUrl: `${SITE_URL}${coursePath(detail.slug)}`,
  });
}

/**
 * Course detail page with Course, BreadcrumbList, and FAQPage JSON-LD.
 *
 * @param props - Route params.
 * @returns Course view and structured data.
 */
export default async function CoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = getCourseDetail(slug);
  if (!detail) notFound();

  const catalog = findById(COURSES, detail.slug);
  const canonical = `${SITE_URL}${coursePath(detail.slug)}`;
  const priceText = detail.fees?.price ?? catalog?.p ?? "4950";
  const numericPrice = priceText.replace(/[^0-9]/g, "") || "4950";
  const duration =
    detail.glance?.facts.find((item) => item.label === "Duration")?.value ??
    catalog?.d ??
    "3 days";

  const breadcrumbs = detail.hero.crumbs.map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.label,
    item: crumb.href ? `${SITE_URL}${crumb.href}` : canonical,
  }));

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Course",
      "@id": `${canonical}/#course`,
      name: detail.hero.title,
      description: detail.meta.description,
      url: canonical,
      provider: {
        "@type": "EducationalOrganization",
        "@id": `${SITE_URL}/#organization`,
        name: "Dhaka Specialty Coffee Academy",
        sameAs: SITE_URL,
      },
      timeRequired: duration,
      offers: {
        "@type": "Offer",
        price: numericPrice,
        priceCurrency: "BDT",
        category: "Barista Training",
        url: `${SITE_URL}/contact`,
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs,
    },
  ];

  if (detail.faq?.items.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: detail.faq.items.map(([question, answer]) => ({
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
      <CourseView detail={detail} />
    </>
  );
}
