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
 * Eight questions in a 2-column split matching the reference FAQ layout.
 *
 * @returns FAQ section.
 */
export function FaqSection() {
  const content = TRAINER_PILLAR.faq;
  const split = content.title.lastIndexOf(" ");

  return (
    <section
      className={`${pages.section} ${pages.band} ${layout.g}`}
      aria-labelledby="trainer-faq"
    >
      <div className={`${layout.in} ${pages.grid} ${pages.g2} ${styles.split}`}>
        <div className={styles.head}>
          <h2 id="trainer-faq" className={pages.display}>
            {split > 0 ? (
              <>
                {content.title.slice(0, split)}{" "}
                <em className="it">{content.title.slice(split + 1)}</em>
              </>
            ) : (
              content.title
            )}
          </h2>
        </div>
        <FaqList items={content.items} tone="dark" />
      </div>
    </section>
  );
}
