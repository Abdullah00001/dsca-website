/**
 * @fileoverview Shared scroll-entrance helper for courses sections.
 * @module features/courses/lib/courses-motion
 */

import gsap from "gsap";

/**
 * Plays a paused timeline once the target scrolls into view.
 *
 * @param target - Element that arms the timeline.
 * @param build - Paused timeline for that section.
 * @returns Disconnects the observer and kills the timeline.
 */
export function playOnEnter(target: Element, build: () => gsap.core.Timeline): () => void {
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
  return () => {
    observer.disconnect();
    timeline.kill();
  };
}
