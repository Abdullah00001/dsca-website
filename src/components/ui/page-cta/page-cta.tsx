/**
 * @fileoverview Reusable page-end CTA band (reference `cta()` / `.last` + `.mq`).
 * @module components/ui/page-cta
 */

"use client";

import { useEffect, useId, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "@/components/ui/button";
import { Marquee } from "@/components/ui/marquee";
import {
  PAGE_CTA_MARQUEE_ITEMS,
  PAGE_CTA_VISIT,
  type PageCtaContent,
} from "@/libs/page-cta";
import layout from "@/styles/layout.module.css";
import styles from "@/components/ui/page-cta/page-cta.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Props for {@link PageCta}.
 */
export interface PageCtaProps {
  /**
   * Band copy. Defaults to the trainers “Meet them in person” preset.
   */
  content?: PageCtaContent;
  /** Optional class name on the section. */
  className?: string;
  /**
   * Closing ticker direction. Other pages keep the reference reverse crawl.
   * Home turns this off so the strip slides left with the earlier marquees.
   * @default true
   */
  marqueeReverse?: boolean;
}

/**
 * Centered teal CTA used before the footer on listing / detail pages.
 *
 * Mirrors reference `cta()`:
 * `section.last` + trailing `.mq[data-mq=r]` gold ticker.
 *
 * @param props - Optional content override.
 * @returns Page-end CTA landmark + marquee.
 */
export function PageCta({
  content = PAGE_CTA_VISIT,
  className,
  marqueeReverse = true,
}: PageCtaProps) {
  const rootRef = useRef<HTMLElement>(null);
  const headingId = useId();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const eyebrow = root.querySelector<HTMLElement>(
      `[data-page-cta="eyebrow"]`,
    );
    const title = root.querySelector<HTMLElement>(`[data-page-cta="title"]`);
    const accent = root.querySelector<HTMLElement>(`.${styles.accent}`);
    const body = root.querySelector<HTMLElement>(`[data-page-cta="body"]`);
    const action = root.querySelector<HTMLElement>(`[data-page-cta="action"]`);
    const shine = root.querySelector<HTMLElement>(`[data-page-cta="shine"]`);

    const ZOOM_IN = 0.78;
    const ZOOM_PEAK = 1.12;
    const ZOOM_OUT = 0.78;
    const mobileQuery = window.matchMedia("(max-width: 767px)");

    /**
     * Title travel through the viewport: enter small, peak at mid, leave small.
     * Direct scroll math — a GSAP scrub on the same element was sticking at the start scale.
     * Phones skip this. The mobile browser chrome changes the viewport height while
     * scrolling, so the scale jumps and the headline flickers.
     */
    const applyZoom = (): void => {
      if (!title) {
        return;
      }
      if (mobileQuery.matches) {
        title.style.transform = "";
        return;
      }
      const rect = root.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = (vh - rect.top) / (vh + rect.height);
      const p = Math.min(1, Math.max(0, progress));
      const scale =
        p < 0.5
          ? ZOOM_IN + (ZOOM_PEAK - ZOOM_IN) * (p / 0.5)
          : ZOOM_PEAK + (ZOOM_OUT - ZOOM_PEAK) * ((p - 0.5) / 0.5);
      title.style.transform = `scale(${scale})`;
    };

    if (title) {
      title.style.transformOrigin = "50% 50%";
      applyZoom();
      window.addEventListener("scroll", applyZoom, { passive: true });
      window.addEventListener("resize", applyZoom);
      mobileQuery.addEventListener("change", applyZoom);
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: root,
          start: "top 78%",
          once: true,
        },
      });

      if (eyebrow) {
        tl.from(
          eyebrow,
          {
            opacity: 0,
            y: 18,
            filter: "blur(6px)",
            duration: 0.55,
          },
          0,
        );
      }

      if (title) {
        // Opacity only — transform is owned by the scroll zoom scrub.
        tl.from(
          title,
          {
            opacity: 0,
            duration: 0.85,
            force3D: false,
          },
          0.08,
        );
      }

      if (accent) {
        tl.from(
          accent,
          mobileQuery.matches
            ? { opacity: 0, y: 8, duration: 0.55 }
            : {
                scale: 0.88,
                y: 10,
                duration: 0.6,
                ease: "back.out(2.2)",
              },
          0.22,
        );
      }

      if (shine) {
        tl.fromTo(
          shine,
          { xPercent: -130, opacity: 0.5 },
          {
            xPercent: 130,
            opacity: 0,
            duration: 1.1,
            ease: "power2.inOut",
          },
          0.2,
        );
      }

      if (body) {
        tl.from(
          body,
          {
            opacity: 0,
            y: 20,
            filter: "blur(6px)",
            duration: 0.55,
          },
          0.32,
        );
      }

      if (action) {
        tl.from(
          action,
          {
            opacity: 0,
            y: 22,
            scale: 0.94,
            duration: 0.6,
            ease: "back.out(1.6)",
          },
          0.42,
        );
      }
    }, root);

    return () => {
      window.removeEventListener("scroll", applyZoom);
      window.removeEventListener("resize", applyZoom);
      mobileQuery.removeEventListener("change", applyZoom);
      if (title) {
        title.style.transform = "";
      }
      ctx.revert();
    };
  }, []);

  return (
    <>
      <section
        ref={rootRef}
        className={[styles.section, layout.g, className]
          .filter(Boolean)
          .join(" ")}
        aria-labelledby={headingId}
      >
        <span
          className={styles.shine}
          data-page-cta="shine"
          aria-hidden="true"
        />
        <div className={`${styles.inner} ${layout.in}`}>
          <p className={styles.eyebrow} data-page-cta="eyebrow">
            {content.eyebrow}
          </p>
          <h2 id={headingId} className={styles.title} data-page-cta="title">
            {content.titleBefore}{" "}
            <span className={styles.accent}>{content.titleAccent}</span>
          </h2>
          <p className={styles.body} data-page-cta="body">
            {content.body}
          </p>
          <div className={styles.action} data-page-cta="action">
            <Button href={content.cta.href} size="big">
              {content.cta.label}
            </Button>
            {content.secondary ? (
              <Button href={content.secondary.href} variant="ghost" size="big">
                {content.secondary.label}
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      <Marquee
        items={PAGE_CTA_MARQUEE_ITEMS}
        reverse={marqueeReverse}
        variant="band"
      />
    </>
  );
}
