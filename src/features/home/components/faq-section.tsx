/**
 * @fileoverview Home FAQ band between the blog and the enrol form.
 * @module features/home/components/faq-section
 */

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { FaqList } from "@/components/page/faq-list";
import { HOME_FAQ_CONTENT } from "@/features/home/lib/faq-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/home/components/faq-section.module.css";

/**
 * English FAQ on the home page, after the video and blog and before the enrol form.
 *
 * @returns FAQ landmark.
 */
export function FaqSection() {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const title = titleRef.current;
    if (!title) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let observer: IntersectionObserver | null = null;
    const ctx = gsap.context(() => {
      const tween = gsap.fromTo(
        title,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power3.out",
          paused: true,
          immediateRender: false,
          clearProps: "opacity,transform",
        },
      );
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) {
            return;
          }
          tween.play();
          observer?.disconnect();
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0 },
      );
      observer.observe(title);
    }, title);

    return () => {
      observer?.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section className={styles.section} aria-labelledby="home-faq-title">
      <div className={`${layout.g} ${layout.in} ${styles.inner}`}>
        <div className={styles.layout}>
          <h2 id="home-faq-title" ref={titleRef} className={styles.title}>
            {HOME_FAQ_CONTENT.title}
          </h2>
          <FaqList items={HOME_FAQ_CONTENT.items} />
        </div>
      </div>
    </section>
  );
}
