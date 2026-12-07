/**
 * @fileoverview Courses index photo hero.
 * @module features/courses/components/courses-hero-section
 */

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { PageHero } from "@/components/page/page-hero";
import { DiscountBadge } from "@/components/ui/discount-badge/discount-badge";
import { COURSES_FILTERS } from "@/features/courses/lib/catalog-content";
import { COURSES_HERO_CONTENT } from "@/features/courses/lib/hero-content";
import { playOnEnter } from "@/features/courses/lib/courses-motion";
import { PHOTO } from "@/features/courses/lib";
import heroStyles from "@/features/courses/components/course-hero-section.module.css";

/**
 * Photo hero for the courses listing.
 *
 * @returns Hero landmark.
 */
export function CoursesHeroSection() {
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
        const timeline = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        const photo = hero.querySelector(".hbg");
        const crumbs = hero.querySelector("[aria-label='Breadcrumb']");
        const title = hero.querySelector("h1");
        const accent = hero.querySelector("h1 em");
        const sub = hero.querySelector(".sub");
        if (photo) {
          timeline.fromTo(
            photo,
            { scale: 1.12 },
            { scale: 1, duration: 1.5, ease: "power2.out", immediateRender: false, clearProps: "transform" },
            0,
          );
        }
        if (crumbs) {
          timeline.fromTo(
            crumbs,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.5, immediateRender: false, clearProps: "opacity,transform" },
            0.05,
          );
        }
        if (title) {
          timeline.fromTo(
            title,
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 0.75, immediateRender: false, clearProps: "opacity,transform" },
            0.12,
          );
        }
        if (accent) {
          timeline.fromTo(
            accent,
            { scale: 0.92, y: 8 },
            { scale: 1, y: 0, duration: 0.55, ease: "back.out(2)", immediateRender: false, clearProps: "transform" },
            0.22,
          );
        }
        if (sub) {
          timeline.fromTo(
            sub,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.55, immediateRender: false, clearProps: "opacity,transform" },
            0.28,
          );
        }
        return timeline;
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
        crumbs={[{ label: "Home", href: "/" }, { label: COURSES_HERO_CONTENT.crumb }]}
        photo={PHOTO.hall}
        title={
          <>
            {COURSES_HERO_CONTENT.titleLead} <em className="it">{COURSES_HERO_CONTENT.titleAccent}</em> {COURSES_HERO_CONTENT.titleTail}
          </>
        }
        sub={
          <>
            {COURSES_HERO_CONTENT.lead}
            <br />
            <br />
            {COURSES_HERO_CONTENT.body}
          </>
        }
        extra={
          <p className={heroStyles.note}>
            <DiscountBadge off="16%" />
            on every course
          </p>
        }
        ticker={COURSES_FILTERS.slice(1)}
      />
    </div>
  );
}
