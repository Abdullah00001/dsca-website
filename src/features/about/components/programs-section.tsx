/**
 * @fileoverview About program cards.
 * @module features/about/components/programs-section
 */

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import pages from "@/components/page/pages.module.css";
import { ABOUT_PROGRAMS_CONTENT } from "@/features/about/lib/programs-content";
import { listCourseDetailSlugs } from "@/features/courses/services/courses.service";
import { COURSE_IMAGE, COURSES, PHOTO, coursePath, courseSlug } from "@/libs/catalog";
import layout from "@/styles/layout.module.css";
import styles from "@/features/about/components/programs-section.module.css";

/**
 * Program cards. Only published detail pages are linked.
 *
 * @returns Programs section.
 */
export function ProgramsSection() {
  const content = ABOUT_PROGRAMS_CONTENT;
  const published = listCourseDetailSlugs();

  return (
    <section className={`${pages.section} ${layout.g}`}>
      <div className={layout.in}>
        <p className={pages.eyebrow}>{content.eyebrow}</p>
        <h2 className={pages.display}>
          {content.titleLead} <em className="it">{content.titleAccent}</em>
        </h2>
        <p className={`${pages.sub} ${styles.lead}`}>
          {content.leadBefore}{" "}
          <Link className={styles.textLink} href={content.leadLink.href}>{content.leadLink.label}</Link>.
        </p>
        <div className={`${pages.grid} ${pages.g3}`}>
          {content.items.map(([title, body, slug]) => {
            const course = COURSES.find((item) => item.id === slug);
            const href = published.includes(courseSlug(slug))
              ? coursePath(slug)
              : undefined;
            return (
              <Card
                key={slug}
                href={href}
                imageSrc={COURSE_IMAGE[slug] ?? PHOTO.bar}
                imageAlt=""
                imageSizes="(max-width: 900px) 100vw, 33vw"
                tag={course?.lv}
                title={title}
                excerpt={body}
              />
            );
          })}
        </div>
        <div className={styles.more}>
          <Button href={content.cta.href}>{content.cta.label}</Button>
        </div>
      </div>
    </section>
  );
}
