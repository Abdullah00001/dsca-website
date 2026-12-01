/**
 * @fileoverview Who learns from DSCA trainers.
 * @module features/trainers/components/audience-section
 */

import pages from "@/components/page/pages.module.css";
import { TRAINER_PILLAR } from "@/features/trainers/lib/pillar-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/trainers/components/audience-section.module.css";

const TONE = [pages.gold, pages.mint] as const;

/**
 * The two confirmed audiences, on the same colored cards as the teaching band.
 *
 * @returns Audience section.
 */
export function AudienceSection() {
  const content = TRAINER_PILLAR.audience;

  return (
    <section className={`${pages.section} ${layout.g}`} aria-labelledby="trainer-audience">
      <div className={layout.in}>
        <h2 id="trainer-audience" className={pages.display}>
          {content.title}
        </h2>
        <div className={`${pages.grid} ${pages.g2} ${styles.grid}`}>
          {content.items.map((item, index) => (
            <div key={item} className={`${pages.teach} ${TONE[index]}`}>
              <p>{item}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
