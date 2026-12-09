/**
 * @fileoverview Trainer roster on the pillar (reference `#trainers` card layout).
 * @module features/trainers/components/roster-section
 */

"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import pages from "@/components/page/pages.module.css";
import { playOnEnter } from "@/features/courses/lib/courses-motion";
import { TRAINER_PILLAR } from "@/features/trainers/lib/pillar-content";
import type { PublicTrainer } from "@/features/trainers/lib/trainers-public";
import { trainerPath } from "@/libs/catalog";
import layout from "@/styles/layout.module.css";
import styles from "@/features/trainers/components/roster-section.module.css";

const ROLE_TONE = [
  pages.tagGold,
  pages.tagMint,
  pages.tagPeach,
  pages.tagGold,
] as const;

/**
 * Splits the last word into `<em className="it">` while preserving exact copy.
 */
function emphasizeLastWord(text: string) {
  const index = text.lastIndexOf(" ");
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)} <em className="it">{text.slice(index + 1)}</em>
    </>
  );
}

export type RosterSectionProps = {
  trainers: readonly PublicTrainer[];
};

/**
 * Portrait cards matching the reference `#trainers` layout:
 * 4 / 4.2 portrait, role pill above name, bio, focus chips, and arrow CTA.
 */
export function RosterSection({ trainers }: RosterSectionProps) {
  const content = TRAINER_PILLAR.roster;
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let stop = () => {};
    const ctx = gsap.context(() => {
      const cards = [...root.querySelectorAll<HTMLElement>(`.${styles.card}`)];
      if (cards.length === 0) {
        return;
      }
      stop = playOnEnter(root, () => {
        const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        tl.fromTo(
          cards,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.1,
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
      className={`${pages.section} ${layout.g}`}
      aria-labelledby="trainer-roster"
    >
      <div className={layout.in}>
        <h2 id="trainer-roster" className={pages.display}>
          {emphasizeLastWord(content.title)}
        </h2>
        <div className={`${pages.grid} ${pages.g2} ${styles.grid}`}>
          {trainers.map((trainer, index) => {
            const pillar = content.people.find(
              (person) => person.id === trainer.key,
            );
            const roleLabel = pillar?.role ?? trainer.role;
            const bio = pillar?.bio ?? trainer.bio;
            const cta =
              pillar?.cta ?? `Learn more about ${trainer.name.split(" ")[0]}`;
            return (
              <Link
                key={trainer.key}
                href={trainerPath(trainer)}
                className={`${pages.card} ${styles.card}`}
              >
                <div className={styles.cover}>
                  <Image
                    src={trainer.image}
                    alt={trainer.imageAlt}
                    fill
                    sizes="(max-width: 900px) 100vw, 50vw"
                    className={styles.img}
                  />
                </div>
                <div className={styles.body}>
                  <span
                    className={`${pages.tag} ${ROLE_TONE[index % ROLE_TONE.length]} ${styles.role}`}
                  >
                    {roleLabel}
                  </span>
                  <h3 className={styles.name}>{trainer.name}</h3>
                  <p className={styles.bio}>{bio}</p>
                  {trainer.focus.length > 0 ? (
                    <div className={styles.chips}>
                      {trainer.focus.slice(0, 3).map((focus) => (
                        <span key={focus} className={styles.focusChip} title={focus}>
                          {focus}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <b className={`${pages.more} ${styles.cta}`}>{cta} →</b>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
