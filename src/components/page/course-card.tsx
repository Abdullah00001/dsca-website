/**
 * @fileoverview Course card (reference `ccard()`).
 */

import { Card, cardPriceClass } from "@/components/ui/card";
import { DiscountBadge } from "@/components/ui/discount-badge/discount-badge";
import { listCourseDetailSlugs } from "@/features/courses/services/courses.service";
import type { CatalogCourse } from "@/libs/catalog";
import { COURSE_IMAGE, coursePath, courseSlug } from "@/libs/catalog";
import styles from "@/components/page/course-card.module.css";

/**
 * Props for {@link CourseCard}.
 */
export type CourseCardProps = {
  course: CatalogCourse;
  /** Match the height of the other cards in the row. */
  fill?: boolean;
};

/**
 * Linked course card with fee and duration.
 *
 * @param props - Course record.
 * @returns Card link.
 */
export function CourseCard({ course, fill = false }: CourseCardProps) {
  const href = listCourseDetailSlugs().includes(courseSlug(course.id))
    ? coursePath(course.id)
    : undefined;
  return (
    <Card
      fill={fill}
      href={href}
      imageSrc={COURSE_IMAGE[course.id] ?? "/assets/courses/10_days.webp"}
      imageAlt=""
      imageSizes="(max-width: 900px) 100vw, 33vw"
      tag={`${course.d} · ${course.lv}`}
      title={course.n}
      excerpt={course.s}
      footer={
        <div className={styles.fee}>
          {course.off ? <DiscountBadge off={course.off} /> : null}
          <div className={cardPriceClass}>
            {course.p}
            {course.o ? <s> {course.o}</s> : null}
          </div>
        </div>
      }
    />
  );
}
