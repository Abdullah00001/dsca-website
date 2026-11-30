/**
 * @fileoverview Fee card beside a course syllabus.
 * @module features/courses/components/course-fee-card
 */

import { Button } from "@/components/ui/button";
import styles from "@/components/page/pages.module.css";
import { COURSE_DETAIL_CONTENT } from "@/features/courses/lib/detail-content";
import type { CatalogCourse } from "@/features/courses/lib";

/**
 * Props for {@link CourseFeeCard}.
 */
export type CourseFeeCardProps = {
  course: CatalogCourse;
};

/**
 * Price, batch facts, and the enroll link.
 *
 * @param props - Course record.
 * @returns Fee aside.
 */
export function CourseFeeCard({ course }: CourseFeeCardProps) {
  const rows = COURSE_DETAIL_CONTENT.feeRows;
  const facts = [
    [rows.duration, course.d],
    [rows.batch, rows.batchValue],
    [rows.next, rows.nextValue],
    [rows.certificate, rows.certificateValue],
  ] as const;

  return (
    <aside className={`${styles.aside} ${styles.fee}`}>
      <div className={styles.feeHead}>
        <span className={styles.eyebrow}>{COURSE_DETAIL_CONTENT.feeEyebrow}</span>
        {course.off ? <span className={`${styles.tag} ${styles.tagGold}`}>{course.off} {COURSE_DETAIL_CONTENT.feeOffSuffix}</span> : null}
      </div>
      <div className={styles.feePrice}>{course.p}</div>
      {course.o ? <s>{course.o}</s> : null}
      <div style={{ margin: "24px 0" }}>
        {facts.map(([label, value]) => (
          <div key={label} className={styles.feeRow}>
            <span>{label}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <Button href="/contact">{COURSE_DETAIL_CONTENT.enroll}</Button>
      <p className={styles.note}>{COURSE_DETAIL_CONTENT.note}</p>
    </aside>
  );
}
