/**
 * @fileoverview Course detail route.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseView } from "@/features/courses";
import { getCourseDetail, listCourseDetailSlugs } from "@/features/courses/services/courses.service";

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
  return {
    title: detail.meta.title,
    description: detail.meta.description,
  };
}

/**
 * Course detail page.
 *
 * @param props - Route params.
 * @returns Course view, or a not-found page when no document exists.
 */
export default async function CoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = getCourseDetail(slug);
  if (!detail) notFound();
  return <CourseView detail={detail} />;
}
