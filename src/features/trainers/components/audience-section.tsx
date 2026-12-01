/**
 * @fileoverview Who learns from DSCA trainers.
 * @module features/trainers/components/audience-section
 */

import pages from "@/components/page/pages.module.css";
import { TRAINER_PILLAR } from "@/features/trainers/lib/pillar-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/trainers/components/audience-section.module.css";

const TONE = [styles.gold, styles.mint] as const;

/**
 * The two confirmed audiences on oversized-numeral reference block cards.
 *
 * @returns Audience section.
 */
export function AudienceSection() {
  const content = TRAINER_PILLAR.audience;
  const split = content.title.lastIndexOf(" ");

  return (
    <section className={`${pages.section} ${layout.g}`} aria-labelledby="trainer-audience">
      <div className={layout.in}>
        <h2 id="trainer-audience" className={pages.display}>
          {split > 0 ? (
            <>
              {content.title.slice(0, split)}{" "}
              <em className="it">{content.title.slice(split + 1)}</em>
            </>
          ) : (
            content.title
          )}
        </h2>
        <div className={`${pages.grid} ${pages.g2} ${styles.grid}`}>
          {content.items.map((item, index) => (
            <div key={item} className={`${styles.card} ${TONE[index % TONE.length]}`}>
              <span className={styles.num}>0{index + 1}</span>
              <p className={styles.body}>{item}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
