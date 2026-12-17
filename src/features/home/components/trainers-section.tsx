/**
 * @fileoverview Home trainers band (reference `.tr-wrap` + `.track`).
 * @module features/home/components/trainers-section
 */

"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { Button } from "@/components/ui/button";
import {
  TRAINERS_CONTENT,
  type HomeTrainer,
} from "@/features/home/lib/trainers-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/home/components/trainers-section.module.css";

export type TrainersSectionProps = {
  trainers?: readonly HomeTrainer[];
};

/**
 * “Taught by people who pour daily” trainer cards after the courses band.
 */
export function TrainersSection({
  trainers = TRAINERS_CONTENT.trainers,
}: TrainersSectionProps) {
  const rootRef = useRef<HTMLElement>(null);
  const items = trainers.length > 0 ? trainers : TRAINERS_CONTENT.trainers;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const intro = root.querySelectorAll<HTMLElement>(
      "[data-trainers-animate='copy']",
    );
    const accent = root.querySelector<HTMLElement>(`.${styles.accent}`);
    const shine = root.querySelector<HTMLElement>(
      "[data-trainers-animate='shine']",
    );
    const cards = [
      ...root.querySelectorAll<HTMLElement>(`.${styles.card}`),
    ];
    const photos = root.querySelectorAll<HTMLElement>(`.${styles.photo}`);
    const names = root.querySelectorAll<HTMLElement>(`.${styles.name}`);
    const roles = root.querySelectorAll<HTMLElement>(`.${styles.role}`);
    const cta = root.querySelector<HTMLElement>(
      "[data-trainers-animate='cta']",
    );

    let played = false;
    let ctx: gsap.Context | undefined;

    const play = () => {
      if (played) return;
      played = true;

      ctx = gsap.context(() => {
        gsap.set(cards, { transformOrigin: "50% 100%" });

        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
        });

        if (intro.length > 0) {
          tl.fromTo(
            intro,
            { opacity: 0, y: 28, filter: "blur(8px)" },
            {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              duration: 0.7,
              stagger: 0.1,
              immediateRender: false,
              clearProps: "filter,transform,opacity",
            },
            0,
          );
        }

        if (accent) {
          tl.fromTo(
            accent,
            { scale: 0.9, y: 8 },
            {
              scale: 1,
              y: 0,
              duration: 0.55,
              ease: "back.out(2.2)",
              immediateRender: false,
              clearProps: "transform",
            },
            0.12,
          );
        }

        if (cta) {
          tl.fromTo(
            cta,
            { opacity: 0, y: 16 },
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              ease: "power2.out",
              immediateRender: false,
              clearProps: "transform,opacity",
            },
            0.2,
          );
        }

        if (shine) {
          tl.fromTo(
            shine,
            { xPercent: -130, opacity: 0.55 },
            {
              xPercent: 130,
              opacity: 0,
              duration: 1.05,
              ease: "power2.inOut",
              immediateRender: false,
            },
            0.18,
          );
        }

        if (cards.length > 0) {
          tl.fromTo(
            cards,
            {
              opacity: 0,
              y: 56,
              rotate: (i) => (i % 2 === 0 ? -3 : 3),
              scale: 0.94,
            },
            {
              opacity: 1,
              y: 0,
              rotate: 0,
              scale: 1,
              duration: 0.8,
              stagger: 0.11,
              ease: "power3.out",
              immediateRender: false,
              clearProps: "transform,opacity",
            },
            0.28,
          );
        }

        if (photos.length > 0) {
          tl.fromTo(
            photos,
            { scale: 1.12 },
            {
              scale: 1,
              duration: 1,
              stagger: 0.11,
              ease: "power2.out",
              immediateRender: false,
              clearProps: "transform",
            },
            0.32,
          );
        }

        if (names.length > 0) {
          tl.fromTo(
            names,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.08,
              ease: "power2.out",
              immediateRender: false,
              clearProps: "transform,opacity",
            },
            0.55,
          );
        }

        if (roles.length > 0) {
          tl.fromTo(
            roles,
            { opacity: 0, y: 10 },
            {
              opacity: 1,
              y: 0,
              duration: 0.4,
              stagger: 0.08,
              ease: "power2.out",
              immediateRender: false,
              clearProps: "transform,opacity",
            },
            0.62,
          );
        }
      }, root);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          play();
        }
      },
      { threshold: 0.12 },
    );

    observer.observe(root);

    return () => {
      observer.disconnect();
      ctx?.revert();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      className={`${styles.section} ${layout.g}`}
      aria-labelledby="trainers-heading"
    >
      <span
        className={styles.shine}
        data-trainers-animate="shine"
        aria-hidden="true"
      />

      <div className={`${styles.inner} ${layout.in}`}>
        <div className={styles.head}>
          <p className={styles.eyebrow} data-trainers-animate="copy">
            {TRAINERS_CONTENT.eyebrow}
          </p>
          <h2
            id="trainers-heading"
            className={styles.title}
            data-trainers-animate="copy"
          >
            {TRAINERS_CONTENT.titleBefore}{" "}
            <span className={styles.accent}>
              {TRAINERS_CONTENT.titleAccent}
            </span>
          </h2>
          <p className={styles.lead} data-trainers-animate="copy">
            {TRAINERS_CONTENT.lead}
          </p>
        </div>
      </div>

      <ul className={`${styles.track} ${layout.in}`}>
        {items.map((trainer) => (
          <li key={trainer.id} className={styles.trackItem}>
            <Link href={trainer.href} className={styles.card} prefetch>
              <div className={styles.photo}>
                <Image
                  src={trainer.image}
                  alt={`${trainer.name}, ${trainer.role}`}
                  fill
                  sizes="(max-width: 900px) 78vw, 25vw"
                  className={styles.img}
                />
              </div>
              <div className={styles.copy}>
                <h3 className={styles.name}>{trainer.name}</h3>
                <small className={styles.role}>{trainer.role}</small>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <div className={`${styles.cta} ${layout.in}`} data-trainers-animate="cta">
        <Button href={TRAINERS_CONTENT.cta.href} variant="line">
          {TRAINERS_CONTENT.cta.label}
        </Button>
      </div>
    </section>
  );
}
