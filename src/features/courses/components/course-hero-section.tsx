/**
 * @fileoverview Course detail photo hero.
 * @module features/courses/components/course-hero-section
 */

"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { PageHero } from "@/components/page/page-hero";
import { Button } from "@/components/ui/button";
import { DiscountBadge } from "@/components/ui/discount-badge/discount-badge";
import styles from "@/components/page/pages.module.css";
import heroStyles from "@/features/courses/components/course-hero-section.module.css";
import { playOnEnter } from "@/features/courses/lib/courses-motion";
import { COURSE_DETAIL_CONTENT } from "@/features/courses/lib/detail-content";
import { COURSE_IMAGE, type CatalogCourse } from "@/features/courses/lib";
import type { CourseDetailCrumb, CourseDetailLink } from "@/features/courses/types/course-detail";

/**
 * Props for {@link CourseHeroSection}.
 */
export type CourseHeroSectionProps = {
  course: CatalogCourse;
  /** Headline when it differs from the catalog name. */
  title?: string;
  /** Substring inside `title` emphasized in serif italic. */
  accent?: string;
  /** Breadcrumbs override from the course document. */
  crumbs?: readonly CourseDetailCrumb[];
  /** Third tag. Defaults to the shared batch label. */
  maxStudents?: string;
  /** Primary enroll CTA in the hero. */
  enroll?: CourseDetailLink;
};

/**
 * Emphasizes `accent` (or the last word) in gold italic.
 */
function emphasize(name: string, accent?: string): ReactNode {
  if (accent) {
    const idx = name.indexOf(accent);
    if (idx >= 0) {
      return (
        <>
          {name.slice(0, idx)}
          <em className="it">{accent}</em>
          {name.slice(idx + accent.length)}
        </>
      );
    }
  }
  const index = name.lastIndexOf(" ");
  if (index < 0) {
    return name;
  }
  return (
    <>
      {name.slice(0, index)} <em className="it">{name.slice(index + 1)}</em>
    </>
  );
}

/**
 * Hero for one course, with photo backdrop, enroll CTA, tags, and best-for line.
 *
 * @param props - Course record and optional detail overrides.
 * @returns Hero landmark.
 */
export function CourseHeroSection({
  course,
  title,
  accent,
  crumbs,
  maxStudents,
  enroll,
}: CourseHeroSectionProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let stop = () => {};
    const ctx = gsap.context(() => {
      const hero = root.querySelector("header");
      if (!hero) {
        return;
      }
      stop = playOnEnter(hero, () => {
        const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        const photo = hero.querySelector(".hbg");
        const crumbEl = hero.querySelector("[aria-label='Breadcrumb']");
        const h1 = hero.querySelector("h1");
        const em = hero.querySelector("h1 em");
        const sub = hero.querySelector(".sub");
        const actions = hero.querySelector(`.${styles.actions}`);

        if (photo) {
          tl.fromTo(
            photo,
            { scale: 1.1 },
            { scale: 1, duration: 1.4, ease: "power2.out", immediateRender: false, clearProps: "transform" },
            0,
          );
        }
        if (crumbEl) {
          tl.fromTo(
            crumbEl,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.45, immediateRender: false, clearProps: "opacity,transform" },
            0.05,
          );
        }
        if (h1) {
          tl.fromTo(
            h1,
            { opacity: 0, y: 26 },
            { opacity: 1, y: 0, duration: 0.75, immediateRender: false, clearProps: "opacity,transform" },
            0.1,
          );
        }
        if (em) {
          tl.fromTo(
            em,
            { scale: 0.92, y: 8 },
            { scale: 1, y: 0, duration: 0.55, ease: "back.out(2)", immediateRender: false, clearProps: "transform" },
            0.2,
          );
        }
        if (sub) {
          tl.fromTo(
            sub,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.55, immediateRender: false, clearProps: "opacity,transform" },
            0.24,
          );
        }
        if (actions) {
          tl.fromTo(
            actions,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.45, immediateRender: false, clearProps: "opacity,transform" },
            0.32,
          );
        }
        return tl;
      });
    }, root);

    return () => {
      stop();
      ctx.revert();
    };
  }, []);

  const breadcrumbItems = crumbs
    ? crumbs.map((item) =>
        item.href ? { label: item.label, href: item.href } : { label: item.label },
      )
    : [
        { label: "Home", href: "/" },
        { label: "Courses", href: "/courses" },
        { label: course.n },
      ];

  return (
    <div ref={rootRef}>
      <PageHero
        photo={COURSE_IMAGE[course.id]}
        photoAlt={`${course.n} training session at DSCA Farmgate`}
        crumbs={breadcrumbItems}
        title={emphasize(title ?? course.n, accent)}
        sub={course.t}
        extra={
          <>
            {course.off || course.p ? (
              <div className={heroStyles.offer}>
                {course.off ? <DiscountBadge off={course.off} /> : null}
                <span className={heroStyles.price}>
                  {course.p}
                  {course.o ? <s>{course.o}</s> : null}
                </span>
              </div>
            ) : null}
            {enroll ? (
              <div className={styles.actions}>
                <Button href={enroll.href}>{enroll.label}</Button>
              </div>
            ) : null}
            <div className={styles.tags}>
              <span className={styles.tag}>{course.d}</span>
              <span className={styles.tag}>{course.lv}</span>
              <span className={styles.tag}>
                {maxStudents ?? COURSE_DETAIL_CONTENT.maxStudents}
              </span>
            </div>
            <p className={styles.best}>
              {COURSE_DETAIL_CONTENT.bestPrefix} {course.best}
            </p>
          </>
        }
      />
    </div>
  );
}
