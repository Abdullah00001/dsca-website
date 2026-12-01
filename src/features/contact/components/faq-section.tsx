/**
 * @fileoverview Questions before enrolment, in the previous two-column FAQ.
 * @module features/contact/components/faq-section
 */

import Link from "next/link";
import { FaqList } from "@/components/page/faq-list";
import pages from "@/components/page/pages.module.css";
import { CONTACT_FAQ_CONTENT } from "@/features/contact/lib/faq-content";
import layout from "@/styles/layout.module.css";

/**
 * Heading beside the accordion, same slot as the old quick answers.
 *
 * @returns FAQ section.
 */
export function FaqSection() {
  const content = CONTACT_FAQ_CONTENT;

  return (
    <section className={`${pages.section} ${layout.g}`}>
      <div className={`${layout.in} ${pages.grid} ${pages.g2}`}>
        <div>
          <h2 className={pages.display}>
            Questions people ask <em className="it">before they enroll</em>
          </h2>
        </div>
        <div>
          <FaqList items={content.items} />
          <div className={pages.actions}>
            {content.links.map((link) => (
              <Link key={link.href} className={pages.more} href={link.href}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
