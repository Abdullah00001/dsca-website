/**
 * @fileoverview How DSCA trainers teach — GSAP ScrollTrigger card stack.
 * @module features/trainers/components/method-section
 */

"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import pages from "@/components/page/pages.module.css";
import { TRAINER_PILLAR } from "@/features/trainers/lib/pillar-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/trainers/components/method-section.module.css";

gsap.registerPlugin(ScrollTrigger);

const CARD_TONE = [
  styles.gold,
  styles.mint,
  styles.paper,
  styles.gold,
  styles.mint,
] as const;

const RESTING_TILT = [-1.6, 1.4, -1.1, 1.5, 0] as const;

/**
 * Five teaching areas arranged as a pinned GSAP scroll card stack on desktop
 * and sticky-layered cards on compact screens.
 *
 * @returns Method section.
 */
export function MethodSection() {
  const content = TRAINER_PILLAR.method;
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) {
      return;
    }

    ScrollTrigger.config({ ignoreMobileResize: true });

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
      () => {
        const cards = [...stage.querySelectorAll<HTMLElement>(`.${styles.card}`)];
        const dots = [...root.querySelectorAll<HTMLElement>(`.${styles.stepDot}`)];
        const total = cards.length;
        if (total < 2) {
          return;
        }

        const setHud = (activeIndex: number, progress: number) => {
          if (progressFillRef.current) {
            progressFillRef.current.style.transform = `scaleX(${Math.max(0.08, progress)})`;
          }
          if (counterRef.current) {
            counterRef.current.textContent = `0${activeIndex + 1} / 0${total}`;
          }
          dots.forEach((dot, idx) => {
            dot.dataset.active = idx === activeIndex ? "true" : "false";
            dot.dataset.passed = idx < activeIndex ? "true" : "false";
          });
        };

        cards.forEach((card, index) => {
          gsap.set(card, {
            zIndex: index + 1,
            transformOrigin: "50% 80%",
            y: index === 0 ? 0 : 120,
            yPercent: index === 0 ? 0 : 18,
            scale: index === 0 ? 1 : 0.94,
            rotate: index === 0 ? 0 : index % 2 === 0 ? -3 : 3,
            opacity: index === 0 ? 1 : 0,
            filter: "brightness(1)",
          });
        });

        setHud(0, 1 / total);

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: root,
            start: "top 72px",
            end: () => `+=${Math.round(window.innerHeight * 2.1)}`,
            pin: true,
            scrub: 0.55,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = Math.min(1, Math.max(0, self.progress));
              const activeIndex = Math.min(
                total - 1,
                Math.floor(p * (total - 0.0001)),
              );
              setHud(activeIndex, (p * (total - 1) + 1) / total);
            },
          },
        });

        for (let step = 1; step < total; step += 1) {
          const at = step - 1;
          const incoming = cards[step];

          tl.to(
            incoming,
            {
              y: 0,
              yPercent: 0,
              scale: 1,
              rotate: step === total - 1 ? 0 : RESTING_TILT[step] * 0.35,
              opacity: 1,
              duration: 1,
            },
            at,
          );

          for (let prev = 0; prev < step; prev += 1) {
            const depth = step - prev;
            const prevCard = cards[prev];
            tl.to(
              prevCard,
              {
                y: -14 * depth,
                scale: Math.max(0.84, 1 - 0.045 * depth),
                rotate: RESTING_TILT[prev],
                opacity: Math.max(0.45, 1 - 0.13 * depth),
                filter: `brightness(${Math.max(0.76, 1 - 0.07 * depth)})`,
                duration: 1,
              },
              at,
            );
          }
        }

        return () => {
          cards.forEach((card) => {
            gsap.set(card, { clearProps: "all" });
          });
          if (progressFillRef.current) {
            progressFillRef.current.style.transform = "";
          }
        };
      },
    );

    return () => {
      mm.revert();
    };
  }, []);

  const titleSplit = content.title.lastIndexOf(" ");

  return (
    <section
      ref={rootRef}
      className={`${pages.section} ${pages.band} ${layout.g} ${styles.section}`}
      aria-labelledby="trainer-method"
    >
      <div className={`${layout.in} ${styles.inner}`}>
        <div className={styles.intro}>
          <h2 id="trainer-method" className={pages.display}>
            {titleSplit > 0 ? (
              <>
                {content.title.slice(0, titleSplit)}{" "}
                <em className="it">{content.title.slice(titleSplit + 1)}</em>
              </>
            ) : (
              content.title
            )}
          </h2>
          <p className={pages.sub}>{content.lead}</p>

          <div className={styles.hud} aria-hidden="true">
            <div className={styles.hudTop}>
              <span ref={counterRef} className={styles.counter}>
                01 / 0{content.items.length}
              </span>
              <span className={styles.track}>
                <span ref={progressFillRef} className={styles.fill} />
              </span>
            </div>
            <ol className={styles.stepList}>
              {content.items.map((item, index) => (
                <li
                  key={item.title}
                  className={styles.stepDot}
                  data-active={index === 0 ? "true" : "false"}
                >
                  <span>0{index + 1}</span>
                  <b>{item.title}</b>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div ref={stageRef} className={styles.stage}>
          <div className={styles.deckBack} aria-hidden="true" />
          <div className={styles.stack}>
            {content.items.map((item, index) => (
              <article
                key={item.title}
                className={`${styles.card} ${CARD_TONE[index % CARD_TONE.length]}`}
                style={{ "--card-index": index } as CSSProperties}
              >
                <div className={styles.head}>
                  <span className={styles.num}>0{index + 1}</span>
                  <h3 className={styles.title}>{item.title}</h3>
                </div>
                <p className={styles.body}>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
