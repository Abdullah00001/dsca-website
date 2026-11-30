/**
 * @fileoverview Courses index (reference `pages.courses`).
 */

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { PageCta } from "@/components/ui/page-cta";
import { CourseCard } from "@/components/page/course-card";
import { CourseCompareTable, courseCompareRows } from "@/components/page/course-compare-table";
import { FaqList } from "@/components/page/faq-list";
import { FilterBar, FilterItem } from "@/components/page/filter-bar";
import { PageHero } from "@/components/page/page-hero";
import { PagesShell } from "@/components/page/pages-shell";
import { PAGE_CTA_POUR } from "@/libs/page-cta";
import { COURSES, PHOTO } from "../lib";

const FILTERS = ["All", "Beginner", "Professional", "Best value", "Flagship", "Add-on"] as const;

const FAQ = [
  ["Do I need experience?", "No. Our courses start from the basics. If you already work in a café, start at the level that matches your skills."],
  ["How much does a barista course cost?", "Intermediate ৳4,950, Professional ৳14,000, Starter Pack ৳17,000, Advance Professional ৳21,000 and Food Safety Management ৳5,000."],
  ["Will I get a certificate?", "Yes. Every course ends with a DSCA completion certificate that can be verified online."],
  ["Do you help with jobs?", "Yes. Our career team helps graduates connect with café employers across Dhaka through CV guidance and referrals."],
] as const;

/**
 * Plays a section when it scrolls into view.
 *
 * @param target - Element that arms the timeline.
 * @param build - Paused timeline for that section.
 * @returns Disconnects the observer.
 */
function playOnEnter(target: Element, build: () => gsap.core.Timeline): () => void {
  const timeline = build();
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) {
        return;
      }
      timeline.play();
      observer.disconnect();
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
  );
  observer.observe(target);
  return () => observer.disconnect();
}

/**
 * Scroll entrances for the courses page. FAQ rows and the closing CTA
 * already animate themselves.
 *
 * @param root - Page root.
 * @returns Cleanup.
 */
function bindCoursesMotion(root: HTMLElement): () => void {
  const stops: Array<() => void> = [];
  const ctx = gsap.context(() => {
    const hero = root.querySelector("header");
    if (hero) {
      stops.push(playOnEnter(hero, () => {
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
      }));
    }

    const catalog = root.querySelector<HTMLElement>("[data-courses='catalog']");
    if (catalog) {
      stops.push(playOnEnter(catalog, () => {
        const timeline = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        const filters = catalog.querySelector("[aria-label='Filter courses']");
        const cards = catalog.querySelectorAll(".equalCards > :not([hidden]) > a");
        const covers = catalog.querySelectorAll(".equalCards > :not([hidden]) > a > div:first-child");
        if (filters) {
          timeline.fromTo(
            filters,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.5, immediateRender: false, clearProps: "opacity,transform" },
            0,
          );
        }
        if (cards.length > 0) {
          timeline.fromTo(
            cards,
            { opacity: 0, y: 42, scale: 0.94 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.75,
              stagger: 0.1,
              immediateRender: false,
              clearProps: "opacity,transform",
            },
            0.12,
          );
        }
        if (covers.length > 0) {
          timeline.fromTo(
            covers,
            { clipPath: "inset(14% 8%)" },
            {
              clipPath: "inset(0% 0%)",
              duration: 0.85,
              stagger: 0.1,
              ease: "power4.out",
              immediateRender: false,
              clearProps: "clipPath",
            },
            0.16,
          );
        }
        return timeline;
      }));

      const grid = catalog.querySelector(".equalCards");
      if (grid) {
        const changes = new MutationObserver(() => {
          const visible = grid.querySelectorAll(":scope > :not([hidden]) > a");
          if (visible.length === 0) {
            return;
          }
          gsap.fromTo(
            visible,
            { opacity: 0, y: 22, scale: 0.97 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.5,
              stagger: 0.07,
              ease: "power3.out",
              overwrite: "auto",
              clearProps: "opacity,transform",
            },
          );
        });
        changes.observe(grid, { attributes: true, attributeFilter: ["hidden"] });
        stops.push(() => changes.disconnect());
      }
    }

    const compare = root.querySelector<HTMLElement>("[data-courses='compare']");
    if (compare) {
      stops.push(playOnEnter(compare, () => {
        const timeline = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        const eyebrow = compare.querySelector(".eyebrow");
        const title = compare.querySelector("h2");
        const accent = compare.querySelector("h2 .it");
        const cells = compare.querySelectorAll("tbody td");
        if (eyebrow) {
          timeline.fromTo(
            eyebrow,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.45, immediateRender: false, clearProps: "opacity,transform" },
            0,
          );
        }
        if (title) {
          timeline.fromTo(
            title,
            { opacity: 0, y: 26 },
            { opacity: 1, y: 0, duration: 0.65, immediateRender: false, clearProps: "opacity,transform" },
            0.08,
          );
        }
        if (accent) {
          timeline.fromTo(
            accent,
            { scale: 0.94 },
            { scale: 1, duration: 0.5, ease: "back.out(1.8)", immediateRender: false, clearProps: "transform" },
            0.16,
          );
        }
        if (cells.length > 0) {
          timeline.fromTo(
            cells,
            { opacity: 0, y: 16 },
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.03,
              immediateRender: false,
              clearProps: "opacity,transform",
            },
            0.22,
          );
        }
        return timeline;
      }));
    }

    const faq = root.querySelector<HTMLElement>("[data-courses='faq']");
    if (faq) {
      stops.push(playOnEnter(faq, () => {
        const timeline = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        const heading = faq.querySelector(":scope > .in > div");
        if (heading) {
          timeline.fromTo(
            heading,
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.65, immediateRender: false, clearProps: "opacity,transform" },
            0,
          );
        }
        return timeline;
      }));
    }
  }, root);

  return () => {
    stops.forEach((stop) => stop());
    ctx.revert();
  };
}

/**
 * Courses listing, comparison table, and FAQ.
 *
 * @returns Courses page.
 */
export function CoursesView() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    return bindCoursesMotion(root);
  }, []);

  return (
    <PagesShell>
      <div ref={rootRef}>
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Courses" }]}
        photo={PHOTO.hall}
        title={
          <>
            Barista <em className="it">courses</em> in Dhaka
          </>
        }
        sub="Five programs from a 3‑day start to a 22‑day advanced track. Every one runs on professional equipment in batches of twelve or fewer and ends with a DSCA certificate you can verify online."
        ticker={FILTERS.slice(1)}
      />
      <section className="sec g" data-courses="catalog">
        <div className="in">
          <FilterBar label="Filter courses" filters={FILTERS} style={{ marginBottom: 40 }}>
            <div className="grid g3 equalCards">
              {COURSES.map((course) => (
                <FilterItem key={course.id} value={course.lv}>
                  <CourseCard course={course} fill />
                </FilterItem>
              ))}
            </div>
          </FilterBar>
        </div>
      </section>
      <section className="sec g dkband dk" data-courses="compare">
        <div className="in">
          <p className="eyebrow">Compare</p>
          <h2 style={{ margin: "18px 0 48px" }}>
            Same academy. <span className="it" style={{ color: "var(--gold)" }}>Different depth.</span>
          </h2>
          <CourseCompareTable rows={courseCompareRows(COURSES)} />
        </div>
      </section>
      <section className="sec g" data-courses="faq">
        <div className="in g2" style={{ alignItems: "start" }}>
          <div>
            <p className="eyebrow">Questions</p>
            <h2 style={{ marginTop: 18 }}>
              Before you <span className="it">enroll</span>
            </h2>
          </div>
          <FaqList items={FAQ} />
        </div>
      </section>
      <PageCta content={PAGE_CTA_POUR} />
      </div>
    </PagesShell>
  );
}
