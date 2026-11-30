/**
 * @fileoverview Courses index FAQ band.
 * @module features/courses/components/courses-faq-section
 */

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { FaqList } from "@/components/page/faq-list";
import { COURSES_FAQ_CONTENT } from "@/features/courses/lib/faq-content";
import { playOnEnter } from "@/features/courses/lib/courses-motion";

/**
 * Questions beside the listing FAQ.
 *
 * @returns FAQ section.
 */
export function CoursesFaqSection() {
  const headingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heading = headingRef.current;
    if (!heading || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let stop = () => {};
    const ctx = gsap.context(() => {
      stop = playOnEnter(heading, () => {
        const timeline = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        timeline.fromTo(
          heading,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.65, immediateRender: false, clearProps: "opacity,transform" },
        );
        return timeline;
      });
    }, heading);

    return () => {
      stop();
      ctx.revert();
    };
  }, []);

  return (
    <section className="sec g">
      <div className="in g2" style={{ alignItems: "start" }}>
        <div ref={headingRef}>
          <p className="eyebrow">{COURSES_FAQ_CONTENT.eyebrow}</p>
          <h2 style={{ marginTop: 18 }}>
            {COURSES_FAQ_CONTENT.titleLead} <span className="it">{COURSES_FAQ_CONTENT.titleAccent}</span>
          </h2>
        </div>
        <FaqList items={COURSES_FAQ_CONTENT.items} />
      </div>
    </section>
  );
}
