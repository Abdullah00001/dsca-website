/**
 * @fileoverview Course comparison table on the courses index.
 * @module features/courses/components/courses-compare-section
 */

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { CourseCompareTable, courseCompareRows } from "@/components/page/course-compare-table";
import { COURSES_COMPARE_CONTENT } from "@/features/courses/lib/compare-content";
import { playOnEnter } from "@/features/courses/lib/courses-motion";
import { COURSES } from "@/features/courses/lib";

/**
 * Forest band with the course, duration, level, batch, and fee table.
 *
 * @returns Comparison section.
 */
export function CoursesCompareSection() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let stop = () => {};
    const ctx = gsap.context(() => {
      stop = playOnEnter(root, () => {
        const timeline = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        const eyebrow = root.querySelector(".eyebrow");
        const title = root.querySelector("h2");
        const accent = root.querySelector("h2 .it");
        const cells = root.querySelectorAll("tbody td");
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
      });
    }, root);

    return () => {
      stop();
      ctx.revert();
    };
  }, []);

  return (
    <section ref={rootRef} className="sec g dkband dk">
      <div className="in">
        <p className="eyebrow">{COURSES_COMPARE_CONTENT.eyebrow}</p>
        <h2 style={{ margin: "18px 0 48px" }}>
          {COURSES_COMPARE_CONTENT.titleLead}{" "}
          <span className="it" style={{ color: "var(--gold)" }}>{COURSES_COMPARE_CONTENT.titleAccent}</span>
        </h2>
        <CourseCompareTable rows={courseCompareRows(COURSES)} />
      </div>
    </section>
  );
}
