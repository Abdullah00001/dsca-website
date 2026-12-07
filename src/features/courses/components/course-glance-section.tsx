/**
 * @fileoverview Editorial hairline specs strip beneath a course hero.
 * @module features/courses/components/course-glance-section
 */

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { DiscountBadge } from "@/components/ui/discount-badge/discount-badge";
import { playOnEnter } from "@/features/courses/lib/courses-motion";
import type { CourseGlanceFact } from "@/features/courses/types/course-detail";
import layout from "@/styles/layout.module.css";
import styles from "@/features/courses/components/course-glance-section.module.css";

/** Props for {@link CourseGlanceSection}. */
export type CourseGlanceSectionProps = {
  title: string;
  accent?: string;
  facts: readonly CourseGlanceFact[];
  /** Discount shown beside the price, such as `16%`. */
  discount?: string;
};

/**
 * Architectural hairline specification strip (`At a Glance`), matching DSCA's
 * home trust ledger instead of boxed cards.
 *
 * @param props - Section heading and facts.
 * @returns Glance landmark.
 */
export function CourseGlanceSection({
  title,
  facts,
  discount,
}: CourseGlanceSectionProps) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let stop = () => {};
    const ctx = gsap.context(() => {
      const cells = [...root.querySelectorAll<HTMLElement>(`.${styles.cell}`)];
      if (cells.length === 0) {
        return;
      }
      stop = playOnEnter(root, () => {
        const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        tl.fromTo(
          cells,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.06,
            immediateRender: false,
            clearProps: "opacity,transform",
          },
        );
        return tl;
      });
    }, root);

    return () => {
      stop();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      className={`${styles.section} ${layout.g}`}
      aria-label={title}
    >
      <div className={layout.in}>
        <dl className={styles.ledger}>
          {facts.map((fact) => (
            <div key={fact.label} className={styles.cell}>
              <dt className={styles.label}>{fact.label}</dt>
              <dd className={styles.valueRow}>
                <b className={styles.value}>{fact.value}</b>
                {fact.label === "Price" && discount ? (
                  <DiscountBadge off={discount} />
                ) : null}
                {fact.compareAt ? (
                  <s className={styles.compare}>{fact.compareAt}</s>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
