/**
 * @fileoverview Other courses under a course detail page.
 * @module features/courses/components/course-related-section
 */

import { CourseCard } from "@/components/page/course-card";
import styles from "@/components/page/pages.module.css";
import { COURSE_DETAIL_CONTENT } from "@/features/courses/lib/detail-content";
import { COURSES, type CatalogCourse } from "@/features/courses/lib";
import layout from "@/styles/layout.module.css";

/**
 * Props for {@link CourseRelatedSection}.
 */
export type CourseRelatedSectionProps = {
  course: CatalogCourse;
};

/**
 * Up to three other courses from the catalog.
 *
 * @param props - The course currently open.
 * @returns Related courses section.
 */
export function CourseRelatedSection({ course }: CourseRelatedSectionProps) {
  const others = COURSES.filter((item) => item.id !== course.id).slice(0, 3);

  return (
    <section className={`${styles.section} ${styles.band} ${layout.g}`}>
      <div className={layout.in}>
        <h2 className={styles.display} style={{ marginBottom: 40 }}>
          {COURSE_DETAIL_CONTENT.othersLead} <em className="it">{COURSE_DETAIL_CONTENT.othersAccent}</em>
        </h2>
        <div className={`${styles.grid} ${styles.g3}`}>
          {others.map((item) => (
            <CourseCard key={item.id} course={item} fill />
          ))}
        </div>
      </div>
    </section>
  );
}
