/**
 * @fileoverview Course detail FAQ band.
 * @module features/courses/components/course-faq-section
 */

import { FaqList } from "@/components/page/faq-list";
import pages from "@/components/page/pages.module.css";
import layout from "@/styles/layout.module.css";
import styles from "@/features/courses/components/course-faq-section.module.css";

/** Props for {@link CourseFaqSection}. */
export type CourseFaqSectionProps = {
  title: string;
  accent?: string;
  items: readonly (readonly [string, string])[];
};

/** Emphasizes `accent` or the last word in italic serif. */
function emphasize(text: string, accent?: string) {
  if (accent) {
    const idx = text.indexOf(accent);
    if (idx >= 0) {
      return (
        <>
          {text.slice(0, idx)}
          <em className="it">{accent}</em>
          {text.slice(idx + accent.length)}
        </>
      );
    }
  }
  const last = text.lastIndexOf(" ");
  if (last < 0) return text;
  return (
    <>
      {text.slice(0, last)} <em className="it">{text.slice(last + 1)}</em>
    </>
  );
}

/**
 * Light two-column FAQ band before related courses.
 *
 * @param props - Heading and Q&A pairs.
 * @returns FAQ landmark.
 */
export function CourseFaqSection({
  title,
  accent,
  items,
}: CourseFaqSectionProps) {
  return (
    <section
      className={`${pages.section} ${layout.g}`}
      aria-labelledby="course-detail-faq"
    >
      <div className={`${layout.in} ${pages.grid} ${pages.g2} ${styles.split}`}>
        <div className={styles.head}>
          <p className={pages.eyebrow}>Questions</p>
          <h2 id="course-detail-faq" className={pages.display}>
            {emphasize(title, accent)}
          </h2>
        </div>
        <FaqList items={items} tone="light" />
      </div>
    </section>
  );
}

