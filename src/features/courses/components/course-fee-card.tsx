/**
 * @fileoverview Fee card beside a course syllabus.
 * @module features/courses/components/course-fee-card
 */

import { Button } from "@/components/ui/button";
import { COURSE_DETAIL_CONTENT } from "@/features/courses/lib/detail-content";
import type { CatalogCourse } from "@/features/courses/lib";
import styles from "@/features/courses/components/course-fee-card.module.css";

/**
 * Props for {@link CourseFeeCard}.
 */
export type CourseFeeCardProps = {
  course: CatalogCourse;
  /** Header eyebrow override (e.g. `Schedule and Fees`). */
  eyebrow?: string;
  /** Batch row value. Defaults to the shared label. */
  batchValue?: string;
  /** Next-batch row value. Defaults to the shared label. */
  nextValue?: string;
};

/**
 * Sticky admission pass card: discount pill, inline price lockup,
 * 2x2 fact tiles, enroll action, and placement note.
 *
 * @param props - Course record and optional overrides.
 * @returns Fee aside.
 */
export function CourseFeeCard({
  course,
  eyebrow,
  batchValue,
  nextValue,
}: CourseFeeCardProps) {
  const rows = COURSE_DETAIL_CONTENT.feeRows;
  const facts = [
    [rows.duration, course.d],
    [rows.batch, batchValue ?? rows.batchValue],
    [rows.next, nextValue ?? rows.nextValue],
    [rows.certificate, rows.certificateValue],
  ] as const;

  return (
    <aside className={styles.card}>
      <div className={styles.head}>
        <span className={styles.eyebrow}>
          {eyebrow ?? COURSE_DETAIL_CONTENT.feeEyebrow}
        </span>
        {course.off ? (
          <span className={styles.badge}>
            {course.off} {COURSE_DETAIL_CONTENT.feeOffSuffix}
          </span>
        ) : null}
      </div>

      <div className={styles.priceBlock}>
        <span className={styles.priceLabel}>Course fee</span>
        <div className={styles.priceRow}>
          <b className={styles.price}>{course.p}</b>
          {course.o ? <s className={styles.compare}>{course.o}</s> : null}
        </div>
      </div>

      <dl className={styles.facts}>
        {facts.map(([label, value]) => (
          <div key={label} className={styles.fact}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.action}>
        <Button href="/contact">{COURSE_DETAIL_CONTENT.enroll}</Button>
      </div>

      <p className={styles.note}>
        <span className={styles.noteDot} aria-hidden="true" />
        <span>{COURSE_DETAIL_CONTENT.note}</span>
      </p>
    </aside>
  );
}
