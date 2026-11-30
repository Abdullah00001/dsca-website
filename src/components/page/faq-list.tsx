/**
 * @fileoverview Reference FAQ accordion (`faq()`).
 */

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./faq-list.module.css";

/** Light page, or the green band used on About. */
export type FaqTone = "light" | "dark";

/**
 * Props for {@link FaqList}.
 */
export type FaqListProps = {
  items: readonly (readonly [string, string])[];
  /** Dark band uses the gold plus and light answer text. */
  tone?: FaqTone;
};

/**
 * Native details accordion matching the reference FAQ.
 *
 * Rows rise in once on scroll. Opening draws a short rule, turns the plus,
 * and eases the answer in. Only one row stays open. Reduced motion keeps
 * the native instant toggle.
 *
 * @param props - Question and answer pairs.
 * @returns FAQ list.
 */
export function FaqList({ items, tone = "light" }: FaqListProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rows = [...root.querySelectorAll<HTMLDetailsElement>("details")];
    const cleanups: Array<() => void> = [];

    rows.forEach((details) => {
      const summary = details.querySelector("summary");
      if (!summary) {
        return;
      }

      if (reduce) {
        const onToggle = (): void => {
          if (!details.open) {
            return;
          }
          rows.forEach((other) => {
            if (other !== details) {
              other.open = false;
            }
          });
        };
        details.addEventListener("toggle", onToggle);
        cleanups.push(() => details.removeEventListener("toggle", onToggle));
        return;
      }

      const parts = readParts(details);
      if (!parts) {
        return;
      }

      const onClick = (event: Event): void => {
        event.preventDefault();
        if (!isRowOpen(details)) {
          rows.forEach((other) => {
            if (other === details || !isRowOpen(other)) {
              return;
            }
            const otherParts = readParts(other);
            if (otherParts) {
              closeAnswer(other, otherParts);
            }
          });
        }
        toggleAnswer(details, parts);
      };

      summary.addEventListener("click", onClick);
      cleanups.push(() => summary.removeEventListener("click", onClick));
    });

    let ctx: gsap.Context | null = null;
    let observer: IntersectionObserver | null = null;

    if (!reduce && rows.length > 0) {
      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          paused: true,
          defaults: { ease: "power3.out" },
        });
        tl.fromTo(
          rows,
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.08,
            immediateRender: false,
            clearProps: "opacity,transform",
          },
        );

        const openRule = root.querySelector<HTMLElement>(
          `details[open] .${styles.rule}`,
        );
        if (openRule) {
          tl.fromTo(
            openRule,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.45,
              ease: "power2.out",
              immediateRender: false,
              clearProps: "transform",
            },
            0.18,
          );
        }

        observer = new IntersectionObserver(
          (entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) {
              return;
            }
            tl.play();
            observer?.disconnect();
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0 },
        );
        observer.observe(root);
      }, root);
    }

    return () => {
      cleanups.forEach((cleanup) => cleanup());
      observer?.disconnect();
      ctx?.revert();
    };
  }, [items]);

  return (
    <div
      ref={rootRef}
      className={tone === "dark" ? `${styles.faq} ${styles.dark}` : styles.faq}
    >
      {items.map(([question, answer], index) => (
        <details key={question} open={index === 0}>
          <summary>
            <span className={styles.question}>{question}</span>
            <span className={styles.plus} aria-hidden="true">
              +
            </span>
          </summary>
          <div className={styles.panel}>
            <span className={styles.rule} aria-hidden="true" />
            <p>{answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}

type AnswerParts = {
  panel: HTMLElement;
  answer: HTMLElement;
  plus: HTMLElement;
  rule: HTMLElement;
};

/**
 * Read the animated pieces of one accordion row.
 *
 * @param details - Accordion row.
 * @returns The panel, answer, plus, and rule, or null when markup is missing.
 */
function readParts(details: HTMLDetailsElement): AnswerParts | null {
  const panel = details.querySelector<HTMLElement>(`.${styles.panel}`);
  const answer = details.querySelector("p");
  const plus = details.querySelector<HTMLElement>(`.${styles.plus}`);
  const rule = details.querySelector<HTMLElement>(`.${styles.rule}`);
  if (!panel || !answer || !plus || !rule) {
    return null;
  }
  return { panel, answer, plus, rule };
}

/**
 * A row counts as open while its answer is visible, including mid-open.
 * A row already closing is left alone.
 *
 * @param details - Accordion row.
 * @returns Whether this row should be shut before another opens.
 */
function isRowOpen(details: HTMLDetailsElement): boolean {
  return details.open && !details.classList.contains(styles.closing);
}

/**
 * Ease a details row shut. The row stays `open` until the tween ends,
 * because a closed details element hides its answer.
 *
 * @param details - Accordion row.
 * @param parts - Panel, answer, plus, and accent rule inside the row.
 */
function closeAnswer(details: HTMLDetailsElement, parts: AnswerParts): void {
  const { panel, answer, plus, rule } = parts;
  const generation = Number(details.dataset.gen ?? "0") + 1;
  details.dataset.gen = String(generation);
  gsap.killTweensOf([panel, answer, plus, rule]);
  details.classList.add(styles.closing);
  gsap.to(plus, { rotate: 0, duration: 0.32, ease: "power2.inOut" });
  gsap.to(rule, { scaleX: 0, duration: 0.28, ease: "power2.in" });
  gsap.to(answer, { opacity: 0, y: 8, duration: 0.22, ease: "power2.in" });
  gsap.to(panel, {
    height: 0,
    duration: 0.38,
    ease: "power2.inOut",
    onComplete: () => {
      if (details.dataset.gen !== String(generation)) {
        return;
      }
      details.open = false;
      details.classList.remove(styles.closing);
      gsap.set([panel, answer, plus, rule], { clearProps: "all" });
    },
  });
}

/**
 * Ease a details row open or shut.
 *
 * @param details - Accordion row.
 * @param parts - Panel, answer, plus, and accent rule inside the row.
 */
function toggleAnswer(details: HTMLDetailsElement, parts: AnswerParts): void {
  const { panel, answer, plus, rule } = parts;
  if (isRowOpen(details)) {
    closeAnswer(details, parts);
    return;
  }

  const generation = Number(details.dataset.gen ?? "0") + 1;
  details.dataset.gen = String(generation);
  gsap.killTweensOf([panel, answer, plus, rule]);
  details.classList.remove(styles.closing);
  details.open = true;
  gsap.fromTo(
    plus,
    { rotate: 0, scale: 0.92 },
    {
      rotate: 45,
      scale: 1,
      duration: 0.48,
      ease: "back.out(1.7)",
      clearProps: "transform",
    },
  );
  gsap.fromTo(
    rule,
    { scaleX: 0 },
    { scaleX: 1, duration: 0.42, ease: "power2.out", clearProps: "transform" },
  );
  gsap.fromTo(
    answer,
    { opacity: 0, y: 12 },
    {
      opacity: 1,
      y: 0,
      duration: 0.42,
      delay: 0.06,
      ease: "power2.out",
      clearProps: "opacity,transform",
    },
  );
  gsap.fromTo(
    panel,
    { height: 0 },
    {
      height: "auto",
      duration: 0.46,
      ease: "power2.out",
      onComplete: () => {
        if (details.dataset.gen !== String(generation)) {
          return;
        }
        gsap.set(panel, { clearProps: "height" });
      },
    },
  );
}
