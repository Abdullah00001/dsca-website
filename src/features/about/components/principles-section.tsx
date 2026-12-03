/**
 * @fileoverview About principles in the home rocket-section zigzag.
 */

"use client";

import { useEffect, useId, useRef } from "react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import pages from "@/components/page/pages.module.css";
import { ABOUT_PRINCIPLES_CONTENT } from "@/features/about/lib/principles-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/about/components/principles-section.module.css";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const ROCKET_SRC = "/assets/rocket.webp";
const ROCKET_ANGLE = 90;

/**
 * Mission band: three principles staggered on a dashed path, with the
 * home rocket traveling between them as the section scrolls.
 *
 * @returns Principles landmark.
 */
export function PrinciplesSection() {
  "use no memo";

  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dashBaseRef = useRef<SVGPathElement>(null);
  const dashLitRef = useRef<SVGPathElement>(null);
  const maskPathRef = useRef<SVGPathElement>(null);
  const rocketRef = useRef<SVGImageElement>(null);
  const maskElRef = useRef<SVGMaskElement>(null);
  const uid = useId().replace(/:/g, "");
  const maskId = `about-principles-${uid}`;

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const svg = svgRef.current;
    const dashBase = dashBaseRef.current;
    const dashLit = dashLitRef.current;
    const maskPath = maskPathRef.current;
    const rocket = rocketRef.current;
    const mask = maskElRef.current;
    if (!root || !stage || !svg || !dashBase || !dashLit || !maskPath || !rocket || !mask) {
      return;
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ctx: gsap.Context | null = null;
    let frame = 0;
    let lastD = "";

    /**
     * Measures a throwaway path so the rocket and the lit dash share one length.
     *
     * @param d - SVG path data.
     * @returns Length in pixels.
     */
    function lengthOf(d: string): number {
      const probe = document.createElementNS("http://www.w3.org/2000/svg", "path");
      probe.setAttribute("d", d);
      svg?.appendChild(probe);
      const len = probe.getTotalLength();
      probe.remove();
      return len;
    }

    /**
     * Rebuilds the zigzag from the current card positions.
     */
    function layout(): void {
      if (!stage || !svg || !mask || !dashBase || !dashLit || !maskPath || !rocket) {
        return;
      }
      const cards = [...stage.querySelectorAll<HTMLElement>(`.${styles.card}`)];
      if (cards.length < 2 || stage.offsetWidth <= 0 || stage.offsetHeight <= 0) {
        return;
      }

      const width = stage.offsetWidth;
      const height = stage.offsetHeight;
      svg.setAttribute("width", String(width));
      svg.setAttribute("height", String(height));
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      mask.setAttribute("x", "-200");
      mask.setAttribute("y", "-200");
      mask.setAttribute("width", String(width + 400));
      mask.setAttribute("height", String(height + 400));

      const stageBox = stage.getBoundingClientRect();
      const boxes = cards.map((card) => {
        const box = card.getBoundingClientRect();
        return {
          l: box.left - stageBox.left,
          r: box.right - stageBox.left,
          t: box.top - stageBox.top,
          cy: box.top + box.height / 2 - stageBox.top,
        };
      });
      const xy = (x: number, y: number) => `${Math.round(x)} ${Math.round(y)}`;
      let d = "";

      for (let i = 1; i < boxes.length; i += 1) {
        const prev = boxes[i - 1];
        const cur = boxes[i];
        const toRight = i % 2 === 1;
        const startX = toRight ? prev.r : prev.l;
        const startY = prev.cy;
        const outward = toRight ? 1 : -1;
        let landX = startX + outward * 48;
        landX = toRight
          ? Math.min(Math.max(landX, cur.l + 20), cur.r - 22)
          : Math.max(Math.min(landX, cur.r - 20), cur.l + 22);
        const run = Math.abs(landX - startX);
        const rise = Math.max(0, cur.t - startY);
        const radius = Math.min(34, run, Math.max(14, rise - 6));
        const approachX = landX - outward * radius;
        const dropY = Math.min(startY + radius, cur.t);
        // Side of the card, rounded corner, then straight down onto the next card.
        const fromCenter = i === 1 ? `M ${xy((prev.l + prev.r) / 2, prev.cy)} L ` : "L ";
        d += `${fromCenter}${xy(startX, startY)} L ${xy(approachX, startY)} Q ${xy(landX, startY)} ${xy(landX, dropY)} L ${xy(landX, cur.t)}`;
        if (i < boxes.length - 1) {
          const exitX = toRight ? cur.l : cur.r;
          d += ` L ${xy(exitX, cur.cy)}`;
        } else {
          d += ` L ${xy(landX, cur.cy)}`;
        }
      }

      if (d === lastD && ctx) {
        return;
      }
      lastD = d;
      ctx?.revert();
      ctx = null;

      const total = Math.max(lengthOf(d), 1);
      for (const path of [dashBase, dashLit, maskPath]) {
        path.setAttribute("d", d);
      }
      gsap.set(maskPath, { strokeDasharray: total, strokeDashoffset: reduce ? 0 : total });
      gsap.set(rocket, {
        transformOrigin: "50% 50%",
        scaleY: 1,
        opacity: 0,
      });

      if (reduce) {
        return;
      }

      ctx = gsap.context(() => {
        const timeline = gsap.timeline({ paused: true, defaults: { ease: "none" } });
        timeline
          .to(
            rocket,
            {
              motionPath: {
                path: dashBase,
                align: dashBase,
                alignOrigin: [0.5, 0.5],
                autoRotate: ROCKET_ANGLE,
              },
              duration: 1,
              immediateRender: true,
            },
            0,
          )
          .to(maskPath, { strokeDashoffset: 0, duration: 1 }, 0);

        const trigger = ScrollTrigger.create({
          trigger: root,
          start: "top 72px",
          end: () => `+=${Math.round(window.innerHeight * 1.35)}`,
          pin: true,
          scrub: 0.45,
          anticipatePin: 1,
          onUpdate: (self) => {
            timeline.progress(self.progress);
            if (self.direction !== 0) {
              gsap.set(rocket, { scaleY: self.direction > 0 ? 1 : -1 });
            }
          },
        });
        // A paused .to() stays at the SVG origin until the pin scrolls.
        // Paint the current path position before the rocket is shown.
        if (trigger.progress > 0) {
          timeline.progress(trigger.progress);
        }
        gsap.set(rocket, { opacity: 1 });
      }, stage);
    }

    const schedule = (): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(layout);
    };

    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      ctx?.revert();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      className={`${pages.section} ${pages.band} ${layout.g}`}
      aria-labelledby="about-principles-title"
    >
      <div className={`${layout.in} ${styles.inner}`}>
        <div>
          <p className={pages.eyebrow}>{ABOUT_PRINCIPLES_CONTENT.eyebrow}</p>
          <h2 id="about-principles-title" className={pages.display}>
            {ABOUT_PRINCIPLES_CONTENT.titleLead} <em className="it">{ABOUT_PRINCIPLES_CONTENT.titleAccent}</em>
          </h2>
          <p className={pages.sub}>{ABOUT_PRINCIPLES_CONTENT.mission}</p>
        </div>

        <div ref={stageRef} className={styles.stage}>
          <svg ref={svgRef} className={styles.route} aria-hidden="true">
            <defs>
              <mask ref={maskElRef} id={maskId} maskUnits="userSpaceOnUse">
                <path
                  ref={maskPathRef}
                  fill="none"
                  stroke="#fff"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </mask>
            </defs>
            <path
              ref={dashBaseRef}
              fill="none"
              stroke="rgba(255,224,138,0.4)"
              strokeWidth="3"
              strokeDasharray="9 9"
              strokeLinecap="round"
            />
            <path
              ref={dashLitRef}
              fill="none"
              stroke="#ffe08a"
              strokeWidth="3"
              strokeDasharray="9 9"
              strokeLinecap="round"
              mask={`url(#${maskId})`}
            />
            <image
              ref={rocketRef}
              href={ROCKET_SRC}
              width="48"
              height="66"
              opacity="0"
              preserveAspectRatio="xMidYMid meet"
            />
          </svg>

          <ol className={styles.stack}>
            {ABOUT_PRINCIPLES_CONTENT.items.map(([title, body], index) => (
              <li key={title} className={styles.card}>
                <b className={styles.index}>0{index + 1}</b>
                <strong className={styles.title}>{title}</strong>
                <p className={styles.body}>{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
