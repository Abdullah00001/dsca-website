/**
 * @fileoverview About story.
 * @module features/about/components/story-section
 */

import pages from "@/components/page/pages.module.css";
import { ABOUT_STORY_CONTENT } from "@/features/about/lib/story-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/about/components/story-section.module.css";

/**
 * Two-column origin story.
 *
 * @returns Story section.
 */
export function StorySection() {
  const content = ABOUT_STORY_CONTENT;

  return (
    <section className={`${pages.section} ${layout.g}`}>
      <div className={`${layout.in} ${pages.grid} ${pages.g2} ${styles.split}`}>
        <div>
          <p className={pages.eyebrow}>{content.eyebrow}</p>
          <h2 className={pages.display}>
            {content.titleLead} <em className="it">{content.titleAccent}</em>
          </h2>
        </div>
        <div className={pages.prose}>
          {content.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
