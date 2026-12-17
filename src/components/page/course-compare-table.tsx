/**
 * @fileoverview Course comparison table from the courses page.
 */

import Link from "next/link";
import { DiscountBadge } from "@/components/ui/discount-badge/discount-badge";
import { coursePath, courseSlug, type CatalogCourse } from "@/libs/catalog";
import styles from "./course-compare-table.module.css";

/** One row in {@link CourseCompareTable}. */
export type CourseCompareRow = {
  id: string;
  name: string;
  duration: string;
  level: string;
  /** Defaults to “Max 12”. */
  batch?: string;
  fee: string;
  /** Crossed-out regular fee, such as `৳5,500`. */
  compareAt?: string;
  /** Discount label, such as `16%`. */
  off?: string;
  /** When set, the course name links here. */
  href?: string;
};

/**
 * Props for {@link CourseCompareTable}.
 */
export type CourseCompareTableProps = {
  rows: readonly CourseCompareRow[];
  /**
   * Paint the forest band behind the table.
   * The courses page already sits on that band, so it leaves this off.
   */
  surface?: boolean;
};

/**
 * Maps catalog courses into comparison rows.
 *
 * @param courses - Catalog records.
 * @param linked - `true` links every name. A slug list links only those courses.
 * @returns Rows for {@link CourseCompareTable}.
 */
export function courseCompareRows(
  courses: readonly CatalogCourse[],
  linked: boolean | readonly string[] = false,
): CourseCompareRow[] {
  const allowed = Array.isArray(linked) ? new Set(linked) : null;
  return courses.map((course) => {
    const slug = courseSlug(course.id);
    return {
      id: course.id,
      name: course.n,
      duration: course.d,
      level: course.lv,
      fee: course.p,
      compareAt: course.o || undefined,
      off: course.off,
      href:
        linked === true || allowed?.has(slug) || allowed?.has(course.id)
          ? coursePath(course.id)
          : undefined,
    };
  });
}

/**
 * Course, duration, level, batch, and fee — the courses-page table.
 *
 * @param props - Rows and whether to paint the green surface.
 * @returns Comparison table.
 */
export function CourseCompareTable({ rows, surface = false }: CourseCompareTableProps) {
  return (
    <div className={`${styles.wrap} ${surface ? styles.surface : ""}`.trim()}>
      <div className={styles.scroll}>
        <table className={styles.table} aria-label="Course comparison">
          <thead>
            <tr>
              <th scope="col">Course</th>
              <th scope="col">Duration</th>
              <th scope="col">Level</th>
              <th scope="col">Batch</th>
              <th scope="col">Fee</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td className={styles.name}>
                  {row.href ? <Link href={row.href}>{row.name}</Link> : row.name}
                </td>
                <td>{row.duration}</td>
                <td>{row.level}</td>
                <td>{row.batch ?? "Max 12"}</td>
                <td>
                  <span className={styles.fee}>
                    <span>{row.fee}</span>
                    {row.compareAt ? (
                      <s className={styles.compare}>{row.compareAt}</s>
                    ) : null}
                    {row.off ? <DiscountBadge off={row.off} /> : null}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
