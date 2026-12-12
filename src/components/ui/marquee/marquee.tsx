/**
 * @fileoverview Reusable gold ticker. Home uses the large strip; the blue CTA uses the band.
 * @module components/ui/marquee
 */

"use client";

import { useEffect, useRef } from "react";
import styles from "@/components/ui/marquee/marquee.module.css";

/**
 * Visual size of the strip.
 * `hero` is the home ticker. `band` is the shorter strip under the blue CTA.
 */
export type MarqueeVariant = "hero" | "band";

/**
 * Props for {@link Marquee}.
 */
export interface MarqueeProps {
  /** Words, each followed by a gold ✦. */
  items: readonly string[];
  /**
   * Crawl direction. Home scrolls forward. The blue CTA strip scrolls in reverse.
   * @default false
   */
  reverse?: boolean;
  /**
   * Strip size. Does not change the gold-on-forest colors.
   * @default "hero"
   */
  variant?: MarqueeVariant;
  /**
   * Pull the strip out to the photo-hero edges. Home does not use this.
   * @default false
   */
  bleed?: boolean;
  /** Optional class name on the outer strip. */
  className?: string;
}

/**
 * One item + gold ✦ separator.
 *
 * @param props - Word label.
 * @returns Marquee item span.
 */
function MarqueeItem({ word }: { word: string }) {
  return (
    <span className={styles.item}>
      <span>{word}</span>
      <b className={styles.star} aria-hidden="true">
        ✦
      </b>
    </span>
  );
}

/**
 * Renders one full word cycle.
 *
 * @param props - Words and a React key prefix for a duplicated cycle.
 * @returns Cycle of marquee items.
 */
function MarqueeCycle({
  items,
  keyPrefix,
}: {
  items: readonly string[];
  keyPrefix: string;
}) {
  return (
    <>
      {items.map((word) => (
        <MarqueeItem key={`${keyPrefix}-${word}`} word={word} />
      ))}
    </>
  );
}

/**
 * Full-bleed gold ticker. Duplicates the strip until it fills the viewport,
 * then loops with the same GSAP `xPercent` math as the home ticker.
 *
 * @param props - Words, direction, and strip size.
 * @returns Accessible-hidden marquee strip.
 */
export function Marquee({
  items,
  reverse = false,
  variant = "hero",
  bleed = false,
  className,
}: MarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const itemsKey = items.join("\u0000");

  useEffect(() => {
    const track = trackRef.current;
    if (!track) {
      return;
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) {
      return;
    }

    let cancelled = false;
    let tween: { kill: () => void } | null = null;
    let baseHtml = "";
    let resizeTimer = 0;
    let idleId = 0;
    let timerId = 0;
    let onResize: (() => void) | null = null;
    const from = reverse ? -50 : 0;
    const to = reverse ? 0 : -50;

    const win = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        opts?: { timeout: number },
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    void (async () => {
      const gsapMod = await import("gsap");
      if (cancelled) {
        return;
      }
      const gsap = gsapMod.default;

      /**
       * Rebuilds the duplicated strip and restarts the infinite scroll.
       * Same math as the home ticker: `need / scrollWidth` → `base.repeat(n * 2)`.
       */
      const setup = (): void => {
        tween?.kill();
        gsap.set(track, { xPercent: from });

        if (!baseHtml) {
          baseHtml = track.innerHTML;
        }
        track.innerHTML = baseHtml;

        const width = track.scrollWidth || 600;
        const need =
          Math.max(window.innerWidth, window.screen.width || 0) * 1.4;
        const n = Math.max(1, Math.ceil(need / width));
        track.innerHTML = baseHtml.repeat(n * 2);

        let duration = 78 * n;
        if (variant === "band") {
          const hero = document.querySelector<HTMLElement>(`.${styles.track}`);
          const heroTween = hero ? gsap.getTweensOf(hero)[0] : undefined;
          if (
            hero &&
            heroTween &&
            hero.offsetWidth > 0 &&
            track.offsetWidth > 0
          ) {
            const heroSpeed = hero.offsetWidth / 2 / heroTween.duration();
            if (heroSpeed > 0) {
              duration = track.offsetWidth / 2 / heroSpeed;
            }
          }
        }

        tween = gsap.fromTo(
          track,
          { xPercent: from },
          {
            xPercent: to,
            duration,
            ease: "none",
            repeat: -1,
          },
        );
      };

      onResize = (): void => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(setup, 150);
      };

      const start = (): void => {
        if (cancelled || !onResize) {
          return;
        }
        setup();
        window.addEventListener("resize", onResize);
      };

      // Defer past LCP — hero owns the first paint budget.
      if (typeof win.requestIdleCallback === "function") {
        idleId = win.requestIdleCallback(start, { timeout: 1800 });
      } else {
        timerId = window.setTimeout(start, 600);
      }
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(resizeTimer);
      window.clearTimeout(timerId);
      if (idleId && typeof win.cancelIdleCallback === "function") {
        win.cancelIdleCallback(idleId);
      }
      if (onResize) {
        window.removeEventListener("resize", onResize);
      }
      tween?.kill();
    };
  }, [itemsKey, reverse, variant]);

  const stripClass = variant === "band" ? styles.band : styles.tick;
  const trackClass = variant === "band" ? styles.bandTrack : styles.track;

  return (
    <div
      className={[stripClass, bleed ? styles.bleed : "", className].filter(Boolean).join(" ")}
      aria-hidden="true"
    >
      <div ref={trackRef} className={trackClass} data-mq={reverse ? "r" : "a"}>
        <MarqueeCycle items={items} keyPrefix="a" />
        <MarqueeCycle items={items} keyPrefix="b" />
      </div>
    </div>
  );
}
