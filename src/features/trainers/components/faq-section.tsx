/**
 * @fileoverview Trainers pillar FAQ.
 * @module features/trainers/components/faq-section
 */

import { FaqList } from "@/components/page/faq-list";
import pages from "@/components/page/pages.module.css";
import { TRAINER_PILLAR } from "@/features/trainers/lib/pillar-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/trainers/components/faq-section.module.css";

/**
 * Eight questions, using the on-page wording.
 *
 * @returns FAQ section.
 */
export function FaqSection() {
  const content = TRAINER_PILLAR.faq;

  return (
    <section className={`${pages.section} ${pages.band} ${layout.g}`} aria-labelledby="trainer-faq">
      <div className={`${layout.in} ${styles.stack}`}>
        <h2 id="trainer-faq" className={pages.display}>
          {content.title}
        </h2>
        <FaqList items={content.items} tone="dark" />
      </div>
    </section>
  );
}
