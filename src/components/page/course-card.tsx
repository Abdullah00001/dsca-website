/**
 * @fileoverview Course card (reference `ccard()`).
 */

import { Card, cardPriceClass } from "@/components/ui/card";
import type { CatalogCourse } from "@/libs/catalog";
import { COURSE_IMAGE } from "@/libs/catalog";

/**
 * Props for {@link CourseCard}.
 */
export type CourseCardProps = {
  course: CatalogCourse;
};

/**
 * Linked course card with fee and duration.
 *
 * @param props - Course record.
 * @returns Card link.
 */
export function CourseCard({ course }: CourseCardProps) {
  return (
    <Card
      href={`/courses/${course.id}`}
      imageSrc={COURSE_IMAGE[course.id] ?? "/assets/courses/bar.jpg"}
      imageAlt=""
      imageSizes="(max-width: 900px) 100vw, 33vw"
      tag={`${course.d} · ${course.lv}`}
      title={course.n}
      excerpt={course.s}
      footer={
        <div className={cardPriceClass}>
          {course.p}
          {course.o ? <s> {course.o}</s> : null}
        </div>
      }
    />
  );
}
