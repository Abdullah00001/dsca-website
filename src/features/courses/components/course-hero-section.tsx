/**
 * @fileoverview Course detail photo hero.
 * @module features/courses/components/course-hero-section
 */

import type { ReactNode } from "react";
import { PageHero } from "@/components/page/page-hero";
import styles from "@/components/page/pages.module.css";
import { COURSE_DETAIL_CONTENT } from "@/features/courses/lib/detail-content";
import type { CatalogCourse } from "@/features/courses/lib";

/**
 * Props for {@link CourseHeroSection}.
 */
export type CourseHeroSectionProps = {
  course: CatalogCourse;
  /** Headline when it differs from the catalog name. */
  title?: string;
  /** Third tag. Defaults to the shared batch label. */
  maxStudents?: string;
};

/**
 * Puts the last word of a course name in the gold italic accent.
 *
 * @param name - Course title.
 * @returns Title with the last word emphasised.
 */
function accentLast(name: string): ReactNode {
  const index = name.lastIndexOf(" ");
  if (index < 0) {
    return name;
  }
  return (
    <>
      {name.slice(0, index)} <em className="it">{name.slice(index + 1)}</em>
    </>
  );
}

/**
 * Hero for one course, with duration, level, and who it is for.
 *
 * @param props - Course record.
 * @returns Hero landmark.
 */
export function CourseHeroSection({ course, title, maxStudents }: CourseHeroSectionProps) {
  return (
    <PageHero
      crumbs={[
        { label: "Home", href: "/" },
        { label: "Courses", href: "/courses" },
        { label: course.id },
      ]}
      title={accentLast(title ?? course.n)}
      sub={course.t}
      extra={
        <>
          <div className={styles.tags}>
            <span className={styles.tag}>{course.d}</span>
            <span className={styles.tag}>{course.lv}</span>
            <span className={styles.tag}>{maxStudents ?? COURSE_DETAIL_CONTENT.maxStudents}</span>
          </div>
          <p className={styles.best}>{COURSE_DETAIL_CONTENT.bestPrefix} {course.best}</p>
        </>
      }
    />
  );
}
