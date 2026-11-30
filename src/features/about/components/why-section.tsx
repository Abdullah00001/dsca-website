/**
 * @fileoverview Why students choose DSCA.
 * @module features/about/components/why-section
 */

import pages from "@/components/page/pages.module.css";
import { ABOUT_WHY_CONTENT } from "@/features/about/lib/why-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/about/components/why-section.module.css";

/**
 * Numbered reasons.
 *
 * @returns Why section.
 */
export function WhySection() {
  const content = ABOUT_WHY_CONTENT;

  return (
    <section className={`${pages.section} ${layout.g}`}>
      <div className={layout.in}>
        <p className={pages.eyebrow}>{content.eyebrow}</p>
        <h2 className={pages.display}>
          {content.titleLead} <em className="it">{content.titleAccent}</em>
        </h2>
        <ol className={styles.reasons}>
          {content.items.map(([title, body], index) => (
            <li key={title} className={styles.reason}>
              <span className={styles.index}>0{index + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
