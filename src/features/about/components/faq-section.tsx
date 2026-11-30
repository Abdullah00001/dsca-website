/**
 * @fileoverview About FAQ.
 * @module features/about/components/faq-section
 */

import { FaqList } from "@/components/page/faq-list";
import pages from "@/components/page/pages.module.css";
import { ABOUT_FAQ_CONTENT } from "@/features/about/lib/faq-content";
import layout from "@/styles/layout.module.css";

/**
 * Questions beside the heading.
 *
 * @returns FAQ section.
 */
export function FaqSection() {
  const content = ABOUT_FAQ_CONTENT;

  return (
    <section className={`${pages.section} ${pages.band} ${layout.g}`}>
      <div className={`${layout.in} ${pages.grid} ${pages.g2}`}>
        <div>
          <p className={pages.eyebrow}>{content.eyebrow}</p>
          <h2 className={pages.display}>
            {content.titleLead} <em className="it">{content.titleAccent}</em>
          </h2>
        </div>
        <FaqList items={content.items} tone="dark" />
      </div>
    </section>
  );
}
