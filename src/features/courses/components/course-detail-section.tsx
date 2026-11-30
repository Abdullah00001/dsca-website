/**
 * @fileoverview Syllabus column and fee card for one course.
 * @module features/courses/components/course-detail-section
 */

import Image from "next/image";
import { FaqList } from "@/components/page/faq-list";
import { CourseFeeCard } from "@/features/courses/components/course-fee-card";
import styles from "@/components/page/pages.module.css";
import { COURSE_DETAIL_CONTENT } from "@/features/courses/lib/detail-content";
import { COURSE_IMAGE, type CatalogCourse } from "@/features/courses/lib";
import layout from "@/styles/layout.module.css";

/**
 * Props for {@link CourseDetailSection}.
 */
export type CourseDetailSectionProps = {
  course: CatalogCourse;
  /** Questions for this course. Defaults to the shared list. */
  faq?: readonly (readonly [string, string])[];
  /** Batch row in the fee card. */
  batchValue?: string;
  /** Next-batch row in the fee card. */
  nextValue?: string;
};

/**
 * Session photo, what you learn, the plan, FAQ, and the fee card.
 *
 * @param props - Course record.
 * @returns Detail section.
 */
export function CourseDetailSection({ course, faq, batchValue, nextValue }: CourseDetailSectionProps) {
  const copy = COURSE_DETAIL_CONTENT;

  return (
    <section className={`${styles.section} ${layout.g}`}>
      <div className={`${layout.in} ${styles.split}`}>
        <div>
          <div className={`${styles.photo} ${styles.photoWide}`} style={{ marginBottom: 56 }}>
            <Image
              src={COURSE_IMAGE[course.id] ?? "/assets/courses/bar.jpg"}
              alt={`${course.n} in session`}
              fill
              sizes="(max-width: 900px) 100vw, 60vw"
            />
            <span>{copy.photoPrefix} {course.n} {copy.photoSuffix}</span>
          </div>
          <h2 className={styles.display}>
            {copy.learnLead} <em className="it">{copy.learnAccent}</em>
          </h2>
          <div className={`${styles.grid} ${styles.g2}`} style={{ gap: 14, margin: "28px 0 64px" }}>
            {course.learn.map((item) => (
              <div key={item} className={styles.learn}>{item}</div>
            ))}
          </div>
          <h2 className={styles.display} style={{ marginBottom: 12 }}>
            {copy.planLead} <em className="it">{copy.planAccent}</em>
          </h2>
          {course.plan.map(([when, what]) => (
            <div key={when} className={styles.plan}>
              <b>{when}</b>
              <span>{what}</span>
            </div>
          ))}
          <div style={{ marginTop: 64 }}>
            <FaqList items={faq ?? copy.faq} />
          </div>
        </div>
        <CourseFeeCard course={course} batchValue={batchValue} nextValue={nextValue} />
      </div>
    </section>
  );
}
