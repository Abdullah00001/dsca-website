/**
 * @fileoverview Visit the academy before enrolling.
 * @module features/trainers/components/visit-section
 */

import { Button } from "@/components/ui/button";
import pages from "@/components/page/pages.module.css";
import { TRAINER_PILLAR } from "@/features/trainers/lib/pillar-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/trainers/components/visit-section.module.css";

/**
 * Address, hours, and the pillar phone spelling.
 *
 * @returns Visit section.
 */
export function VisitSection() {
  const content = TRAINER_PILLAR.visit;

  return (
    <section className={`${pages.section} ${layout.g}`} aria-labelledby="trainer-visit">
      <div className={layout.in}>
        <h2 id="trainer-visit" className={pages.display}>
          {content.title}
        </h2>
        <p className={pages.sub}>{content.body}</p>
        <dl className={styles.facts}>
          <div>
            <dt>{content.addressLabel}</dt>
            <dd>{content.address}</dd>
          </div>
          <div>
            <dt>{content.hoursLabel}</dt>
            <dd>{content.hours}</dd>
          </div>
          <div>
            <dt>{content.phoneLabel}</dt>
            <dd>
              <a className={styles.phone} href={content.phoneHref}>
                {content.phone}
              </a>
            </dd>
          </div>
        </dl>
        <Button href={content.cta.href}>{content.cta.label}</Button>
      </div>
    </section>
  );
}
