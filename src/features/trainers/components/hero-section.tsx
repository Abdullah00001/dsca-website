/**
 * @fileoverview Trainers pillar hero.
 * @module features/trainers/components/hero-section
 */

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/page/page-hero";
import { playOnEnter } from "@/features/courses/lib/courses-motion";
import { TRAINER_PILLAR } from "@/features/trainers/lib/pillar-content";
import { PHOTO } from "@/libs/catalog";
import { formatGoogleRating } from "@/libs/google-rating";
import type { GoogleReviewSummary } from "@/libs/google-reviews";
import pages from "@/components/page/pages.module.css";
import styles from "@/features/trainers/components/hero-section.module.css";

/**
 * Props for {@link HeroSection}.
 */
export type TrainersHeroProps = {
  /** Live Google listing. The rating line stays generic when this is missing. */
  google?: GoogleReviewSummary | null;
};

/**
 * Photo hero, visit and course actions, trust line, and teaching-cycle ticker.
 *
 * @param props - Optional live Google summary for the rating line.
 * @returns Hero landmark.
 */
export function HeroSection({ google }: TrainersHeroProps) {
  const content = TRAINER_PILLAR.hero;
  const trust = content.trust.map((item) =>
    item === "Rated on Google." && google
      ? `Rated ${formatGoogleRating(google.rating)} on Google by ${google.count} reviewers.`
      : item,
  );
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
        const crumbs = hero.querySelector("[aria-label='Breadcrumb']");
        const title = hero.querySelector("h1");
        const accent = hero.querySelector("h1 em");
        const sub = hero.querySelector(".sub");
        const actions = hero.querySelector(`.${pages.actions}`);
        const trust = hero.querySelector(`.${styles.trust}`);

        if (photo) {
          tl.fromTo(
            photo,
            { scale: 1.1 },
            { scale: 1, duration: 1.4, ease: "power2.out", immediateRender: false, clearProps: "transform" },
            0,
          );
        }
        if (crumbs) {
          tl.fromTo(
            crumbs,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.5, immediateRender: false, clearProps: "opacity,transform" },
            0.05,
          );
        }
        if (title) {
          tl.fromTo(
            title,
            { opacity: 0, y: 26 },
            { opacity: 1, y: 0, duration: 0.75, immediateRender: false, clearProps: "opacity,transform" },
            0.12,
          );
        }
        if (accent) {
          tl.fromTo(
            accent,
            { scale: 0.92, y: 8 },
            { scale: 1, y: 0, duration: 0.55, ease: "back.out(2)", immediateRender: false, clearProps: "transform" },
            0.22,
          );
        }
        if (sub) {
          tl.fromTo(
            sub,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.55, immediateRender: false, clearProps: "opacity,transform" },
            0.26,
          );
        }
        if (actions) {
          tl.fromTo(
            actions,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.5, immediateRender: false, clearProps: "opacity,transform" },
            0.34,
          );
        }
        if (trust) {
          tl.fromTo(
            trust,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.45, immediateRender: false, clearProps: "opacity,transform" },
            0.42,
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

  return (
    <div ref={rootRef}>
      <PageHero
        photo={PHOTO.staff2}
        photoAlt="DSCA trainers on the academy floor in Farmgate"
        crumbs={[{ label: "Home", href: "/" }, { label: content.crumb }]}
        title={
          <>
            {content.titleBefore} <em className="it">{content.titleAccent}</em>{" "}
            {content.titleAfter}
          </>
        }
        sub={content.sub}
        ticker={content.ticker}
        extra={
          <>
            <div className={pages.actions}>
              <Button href={content.primary.href}>{content.primary.label}</Button>
              <Button href={content.secondary.href} variant="ghost">
                {content.secondary.label}
              </Button>
            </div>
            <ul className={styles.trust}>
              {trust.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        }
      />
    </div>
  );
}
