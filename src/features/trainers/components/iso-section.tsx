/**
 * @fileoverview Why the ISO certification matters to a student.
 * @module features/trainers/components/iso-section
 */

import pages from "@/components/page/pages.module.css";
import { TRAINER_PILLAR } from "@/features/trainers/lib/pillar-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/trainers/components/iso-section.module.css";

/**
 * Quality-management explanation. Scope, year, and certifier stay off.
 *
 * @returns ISO section.
 */
export function IsoSection() {
  const content = TRAINER_PILLAR.iso;

  return (
    <section className={`${pages.section} ${pages.band} ${layout.g}`} aria-labelledby="trainer-iso">
      <div className={`${layout.in} ${styles.copy}`}>
        <h2 id="trainer-iso" className={pages.display}>
          {content.title}
        </h2>
        <p className={pages.sub}>{content.body}</p>
      </div>
    </section>
  );
}
