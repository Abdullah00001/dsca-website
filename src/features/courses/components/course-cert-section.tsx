/**
 * @fileoverview Course certification highlight band.
 * @module features/courses/components/course-cert-section
 */

import Image from "next/image";
import { Button } from "@/components/ui/button";
import pages from "@/components/page/pages.module.css";
import type { CourseDetailLink } from "@/features/courses/types/course-detail";
import layout from "@/styles/layout.module.css";
import styles from "@/features/courses/components/course-cert-section.module.css";

/** Props for {@link CourseCertSection}. */
export type CourseCertSectionProps = {
  title: string;
  accent?: string;
  body: string;
  image: string;
  imageAlt: string;
  cta: CourseDetailLink;
};

/** Emphasizes `accent` in gold italic inside `title`. */
function emphasize(text: string, accent?: string) {
  if (accent) {
    const idx = text.indexOf(accent);
    if (idx >= 0) {
      return (
        <>
          {text.slice(0, idx)}
          <em className="it">{accent}</em>
          {text.slice(idx + accent.length)}
        </>
      );
    }
  }
  return text;
}

/**
 * Forest band pairing SCA/ISO certification copy with the tilted certificate frame.
 *
 * @param props - Certification copy, image, and CTA.
 * @returns Certification landmark.
 */
export function CourseCertSection({
  title,
  accent,
  body,
  image,
  imageAlt,
  cta,
}: CourseCertSectionProps) {
  return (
    <section
      className={`${pages.section} ${pages.band} ${layout.g}`}
      aria-labelledby="course-certification"
    >
      <div className={`${layout.in} ${pages.grid} ${pages.g2} ${styles.split}`}>
        <div>
          <p className={pages.eyebrow}>ISO 9001:2015 Standard</p>
          <h2 id="course-certification" className={pages.display}>
            {emphasize(title, accent)}
          </h2>
          <p className={pages.sub}>{body}</p>
          <div className={styles.actions}>
            <Button href={cta.href}>{cta.label}</Button>
          </div>
        </div>
        <figure className={styles.frameWrap}>
          <div className={styles.paper}>
            <Image
              src={image}
              alt={imageAlt}
              width={440}
              height={570}
              sizes="(max-width: 900px) 90vw, 400px"
              className={styles.certImg}
            />
          </div>
        </figure>
      </div>
    </section>
  );
}

