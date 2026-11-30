/**
 * @fileoverview Filterable course cards on the courses index.
 * @module features/courses/components/courses-catalog-section
 */

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { CourseCard } from "@/components/page/course-card";
import { FilterBar, FilterItem } from "@/components/page/filter-bar";
import { COURSES_CATALOG_CONTENT, COURSES_FILTERS } from "@/features/courses/lib/catalog-content";
import { playOnEnter } from "@/features/courses/lib/courses-motion";
import { COURSES } from "@/features/courses/lib";

/**
 * Filter pills and the course card grid.
 *
 * @returns Catalog section.
 */
export function CoursesCatalogSection() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const stops: Array<() => void> = [];
    const ctx = gsap.context(() => {
      stops.push(playOnEnter(root, () => {
        const timeline = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        const filters = root.querySelector("[aria-label='Filter courses']");
        const cards = root.querySelectorAll(".equalCards > :not([hidden]) > a");
        const covers = root.querySelectorAll(".equalCards > :not([hidden]) > a > div:first-child");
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

      const grid = root.querySelector(".equalCards");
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
    }, root);

    return () => {
      stops.forEach((stop) => stop());
      ctx.revert();
    };
  }, []);

  return (
    <section ref={rootRef} className="sec g">
      <div className="in">
        <FilterBar label={COURSES_CATALOG_CONTENT.filterLabel} filters={COURSES_FILTERS} style={{ marginBottom: 40 }}>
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
  );
}
