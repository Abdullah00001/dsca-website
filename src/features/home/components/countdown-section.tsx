"use client";

/**
 * @fileoverview Home next-batch countdown, placed after the ISO certificate band.
 * @module features/home/components/countdown-section
 */

import { useEffect, useRef, useState, type PointerEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "@/components/ui/button";
import {
  COUNTDOWN_CONTENT,
  getNextBatchDate,
} from "@/features/home/lib/countdown-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/home/components/countdown-section.module.css";

gsap.registerPlugin(ScrollTrigger);

type Parts = {
  ms: number;
  d: number;
  h: number;
  m: number;
  s: number;
};

const UNIT_MAX = { d: 1, h: 24, m: 60, s: 60 } as const;

/**
 * Splits remaining time until `targetMs`.
 *
 * @param targetMs - Next batch midnight, in ms.
 * @param now - Current time in ms.
 */
function splitRemaining(targetMs: number, now: number): Parts {
  const ms = Math.max(0, targetMs - now);
  const t = Math.floor(ms / 1000);
  return {
    ms,
    d: Math.floor(t / 86400),
    h: Math.floor((t / 3600) % 24),
    m: Math.floor((t / 60) % 60),
    s: t % 60,
  };
}

/**
 * Next-batch panel: copy, shared CTA, and a four-tile countdown.
 *
 * @returns Countdown section for the home page.
 */
export function CountdownSection() {
  const rootRef = useRef<HTMLElement>(null);
  const panelWrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const daySpan = useRef(1);
  const [parts, setParts] = useState<Parts | null>(null);

  useEffect(() => {
    let target = getNextBatchDate();

    const tick = () => {
      const now = Date.now();
      if (target.getTime() - now <= 0) {
        target = getNextBatchDate(new Date(now));
      }
      daySpan.current = Math.max(
        1,
        Math.ceil((target.getTime() - now) / 864e5),
      );
      setParts(splitRemaining(target.getTime(), now));
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const wrap = panelWrapRef.current;
    if (!root || !wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.to(wrap, {
        "--a": 360,
        duration: 8,
        ease: "none",
        repeat: -1,
      });

      const copy = root.querySelectorAll<HTMLElement>("[data-count-animate='copy']");
      const cta = root.querySelector<HTMLElement>("[data-count-animate='cta']");
      const cards = root.querySelectorAll<HTMLElement>("[data-count-animate='card']");

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: root,
          start: "top 72%",
          once: true,
        },
      });

      tl.from(wrap, { y: 48, duration: 1.1, immediateRender: false });
      if (copy.length > 0) {
        tl.from(copy, { y: 24, duration: 0.7, stagger: 0.08, immediateRender: false }, 0.35);
      }
      if (cta) {
        tl.from(cta, { y: 16, duration: 0.5, immediateRender: false }, 0.7);
      }
      if (cards.length > 0) {
        tl.from(
          cards,
          { y: 28, duration: 0.7, stagger: 0.1, immediateRender: false },
          0.45,
        );
      }
    }, root);

    return () => ctx.revert();
  }, []);

  const shown = parts ?? { ms: 1, d: 0, h: 0, m: 0, s: 0 };
  const ended = shown.ms === 0;
  const urgent = !ended && shown.ms < 48 * 3600e3;
  const values = { d: shown.d, h: shown.h, m: shown.m, s: shown.s };
  const den = { ...UNIT_MAX, d: Math.max(daySpan.current, 1) };

  const onPanelMove = (event: PointerEvent<HTMLDivElement>) => {
    const panel = panelRef.current;
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    panel.style.setProperty("--px", `${event.clientX - rect.left}px`);
    panel.style.setProperty("--py", `${event.clientY - rect.top}px`);
  };

  return (
    <section
      ref={rootRef}
      id="next-batch"
      className={`${styles.section} ${layout.g}`}
      aria-labelledby="countdown-heading"
    >
      <div className={layout.in}>
        <div ref={panelWrapRef} className={styles.panelWrap}>
          <div
            ref={panelRef}
            className={styles.panel}
            onPointerMove={onPanelMove}
          >
            <div className={styles.spot} />
            <div className={`${styles.orb} ${styles.orbGold}`} />
            <div className={`${styles.orb} ${styles.orbGreen}`} />

            <div className={styles.grid}>
              <div>
                <p className={styles.eyebrow} data-count-animate="copy">
                  <span className={styles.liveDot} aria-hidden />
                  <span>{ended ? COUNTDOWN_CONTENT.endedEyebrow : COUNTDOWN_CONTENT.eyebrow}</span>
                  {urgent ? <span className={styles.urgent}>{COUNTDOWN_CONTENT.urgent}</span> : null}
                </p>
                <h2
                  id="countdown-heading"
                  className={styles.title}
                  data-count-animate="copy"
                >
                  {COUNTDOWN_CONTENT.titleBefore}{" "}
                  <span className={styles.accent}>{COUNTDOWN_CONTENT.titleAccent}</span>
                </h2>
                <p className={styles.lead} data-count-animate="copy">
                  {COUNTDOWN_CONTENT.lead}
                </p>
                <div className={styles.cta} data-count-animate="cta">
                  <Button href={COUNTDOWN_CONTENT.cta.href}>
                    {ended ? COUNTDOWN_CONTENT.endedCta : COUNTDOWN_CONTENT.cta.label}
                  </Button>
                </div>
              </div>

              <div className={styles.cards}>
                <p className={styles.srOnly} aria-live="polite">
                  {parts
                    ? `${shown.d} days, ${shown.h} hours, ${shown.m} minutes remaining`
                    : "Countdown loading"}
                </p>
                {COUNTDOWN_CONTENT.units.map((unit) => {
                  const value = values[unit.id];
                  const frac = Math.min(1, value / den[unit.id]);
                  return (
                    <div
                      key={unit.id}
                      className={styles.tilt}
                      data-count-animate="card"
                      onPointerMove={(event) => {
                        const rect = event.currentTarget.getBoundingClientRect();
                        const px = ((event.clientX - rect.left) / rect.width) * 100;
                        const py = ((event.clientY - rect.top) / rect.height) * 100;
                        event.currentTarget.style.setProperty("--mx", `${px}%`);
                        event.currentTarget.style.setProperty("--my", `${py}%`);
                      }}
                    >
                      <div className={styles.glare} />
                      <svg className={styles.ring} aria-hidden>
                        <rect
                          className={
                            unit.id === "s"
                              ? `${styles.ringRect} ${styles.ringSeconds}`
                              : styles.ringRect
                          }
                          x="1.5"
                          y="1.5"
                          width="97%"
                          height="97%"
                          rx="22"
                          pathLength={1}
                          strokeDasharray="1"
                          strokeDashoffset={1 - frac}
                        />
                      </svg>
                      <div className={styles.digits} aria-hidden>
                        {String(value).padStart(2, "0")}
                      </div>
                      <p className={styles.lab}>{unit.label}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
