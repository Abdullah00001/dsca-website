/**
 * @fileoverview How DSCA trainers teach.
 * @module features/trainers/components/method-section
 */

import pages from "@/components/page/pages.module.css";
import { TRAINER_PILLAR } from "@/features/trainers/lib/pillar-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/trainers/components/method-section.module.css";

const TONE = [pages.gold, pages.mint, pages.ink] as const;

/**
 * Five skill areas on the reference teaching cards. No course names.
 *
 * @returns Method section.
 */
export function MethodSection() {
  const content = TRAINER_PILLAR.method;

  return (
    <section className={`${pages.section} ${pages.band} ${layout.g}`} aria-labelledby="trainer-method">
      <div className={layout.in}>
        <h2 id="trainer-method" className={pages.display}>
          {content.title}
        </h2>
        <p className={pages.sub}>{content.lead}</p>
        <div className={`${pages.grid} ${pages.g3} ${styles.grid}`}>
          {content.items.map((item, index) => (
            <div key={item.title} className={`${pages.teach} ${TONE[index % TONE.length]}`}>
              <b>{item.title}</b>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
