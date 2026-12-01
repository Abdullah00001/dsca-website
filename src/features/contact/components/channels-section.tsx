/**
 * @fileoverview Contact methods on a rocket path, left of the form.
 * @module features/contact/components/channels-section
 */

"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CONTACT_CHANNELS_CONTENT } from "@/features/contact/lib/channels-content";
import styles from "@/features/contact/components/channels-section.module.css";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const ROCKET_SRC = "/assets/rocket.svg";
const ROCKET_ANGLE = 90;
const TONES = [styles.mint, styles.forest, styles.gold, styles.paper] as const;

const ICONS: Record<(typeof CONTACT_CHANNELS_CONTENT.items)[number]["title"], ReactNode> = {
  WhatsApp: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 3.2A8.7 8.7 0 0 0 4.6 16.3L3.4 20.6l4.4-1.2A8.7 8.7 0 1 0 12 3.2zm4.9 12.3c-.2.6-1.2 1.1-1.6 1.1-.4.1-.9.1-1.5-.1-.3-.1-.8-.3-1.3-.5-2.3-1-3.8-3.3-3.9-3.5-.1-.2-1-1.3-1-2.4s.6-1.7.8-1.9c.2-.2.5-.3.6-.3h.5c.1 0 .3 0 .5.4.2.5.7 1.8.8 1.9.1.1 0 .3 0 .4l-.4.5c-.1.1-.2.2-.1.4.1.3.6 1.1 1.4 1.8.9.8 1.7 1 2 .1.2.1 1.3.6 1.5.7.2.1.3.2.4.3 0 .2 0 .7-.2 1.3z"
      />
    </svg>
  ),
  Phone: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M7 3.6c.3-.3.7-.4 1-.3l2 .5c.4.1.6.4.7.8l.7 2.2c.1.4 0 .8-.3 1L9.8 9.3a9.6 9.6 0 0 0 4.9 4.9l1.5-1.3c.3-.3.7-.4 1.1-.3l2.2.7c.4.1.6.4.8.7l.5 2c.1.4 0 .8-.3 1.1l-1.3 1.3c-.3.3-.7.4-1.1.4C10.2 19.4 4.6 13.8 4.1 6c0-.4.1-.8.4-1.1L7 3.6z"
      />
    </svg>
  ),
  Visit: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2.8c-3.4 0-6.2 2.7-6.2 6.1 0 4.6 6.2 12.3 6.2 12.3s6.2-7.7 6.2-12.3c0-3.4-2.8-6.1-6.2-6.1zm0 8.3a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4z"
      />
    </svg>
  ),
  Email: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M4 6.2A2.2 2.2 0 0 1 6.2 4h11.6A2.2 2.2 0 0 1 20 6.2v11.6a2.2 2.2 0 0 1-2.2 2.2H6.2A2.2 2.2 0 0 1 4 17.8V6.2zm1.4.5 6.6 4.6 6.6-4.6v-.5L12 11.3 5.4 6.7v0z"
      />
    </svg>
  ),
};

/**
 * Staggered contact cards with the home rocket riding the dashed path.
 *
 * @returns Rocket column.
 */
export function ChannelsSection() {
  "use no memo";

  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dashBaseRef = useRef<SVGPathElement>(null);
  const dashLitRef = useRef<SVGPathElement>(null);
  const maskPathRef = useRef<SVGPathElement>(null);
  const rocketRef = useRef<SVGImageElement>(null);
  const maskElRef = useRef<SVGMaskElement>(null);
  const uid = useId().replace(/:/g, "");
  const maskId = `contact-channels-${uid}`;

  useEffect(() => {
    const stage = stageRef.current;
    const svg = svgRef.current;
    const dashBase = dashBaseRef.current;
    const dashLit = dashLitRef.current;
    const maskPath = maskPathRef.current;
    const rocket = rocketRef.current;
    const mask = maskElRef.current;
    if (!stage || !svg || !dashBase || !dashLit || !maskPath || !rocket || !mask) {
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
        let landX = startX + outward * 36;
        landX = toRight
          ? Math.min(Math.max(landX, cur.l + 16), cur.r - 18)
          : Math.max(Math.min(landX, cur.r - 16), cur.l + 18);
        const run = Math.abs(landX - startX);
        const rise = Math.max(0, cur.t - startY);
        const radius = Math.min(28, run, Math.max(12, rise - 6));
        const approachX = landX - outward * radius;
        const dropY = Math.min(startY + radius, cur.t);
        const fromCenter = i === 1 ? `M ${xy((prev.l + prev.r) / 2, prev.cy)} L ` : "L ";
        d += `${fromCenter}${xy(startX, startY)} L ${xy(approachX, startY)} Q ${xy(landX, startY)} ${xy(landX, dropY)} L ${xy(landX, cur.t)}`;
        if (i < boxes.length - 1) {
          const exitX = toRight ? cur.l : cur.r;
          d += ` L ${xy(exitX, cur.cy)}`;
        } else {
          d += ` L ${xy(landX, cur.cy)}`;
        }
      }

      const row = stage.parentElement;
      const pin = window.matchMedia("(min-width: 901px)").matches && Boolean(row);
      const signature = `${pin ? "pin" : "scrub"}|${d}`;
      if (signature === lastD && ctx) {
        return;
      }
      lastD = signature;
      ctx?.revert();
      ctx = null;

      const total = Math.max(lengthOf(d), 1);
      for (const path of [dashBase, dashLit, maskPath]) {
        path.setAttribute("d", d);
      }
      gsap.set(maskPath, { strokeDasharray: total, strokeDashoffset: reduce ? 0 : total });
      gsap.set(rocket, { transformOrigin: "50% 50%", scaleY: 1, opacity: 0 });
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
          trigger: pin && row ? row : stage,
          start: pin
            ? () => {
                const nav = document.querySelector('nav[aria-label="Primary"]');
                const height = nav ? Math.ceil(nav.getBoundingClientRect().height) : 86;
                return `top ${Math.max(height, 86) + 32}px`;
              }
            : "top 75%",
          end: pin ? () => `+=${Math.round(window.innerHeight * 1.35)}` : "bottom 25%",
          pin,
          scrub: pin ? 0.45 : 0.6,
          anticipatePin: pin ? 1 : 0,
          onUpdate: (self) => {
            timeline.progress(self.progress);
            if (self.direction !== 0) {
              gsap.set(rocket, { scaleY: self.direction > 0 ? 1 : -1 });
            }
          },
        });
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
    <div ref={stageRef} className={styles.stage}>
      <svg ref={svgRef} className={styles.route} aria-hidden="true">
        <defs>
          <mask ref={maskElRef} id={maskId} maskUnits="userSpaceOnUse">
            <path
              ref={maskPathRef}
              fill="none"
              stroke="#fff"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
        </defs>
        <path
          ref={dashBaseRef}
          fill="none"
          stroke="rgba(10,122,75,0.35)"
          strokeWidth="3"
          strokeDasharray="9 9"
          strokeLinecap="round"
        />
        <path
          ref={dashLitRef}
          fill="none"
          stroke="#0a7a4b"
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
        {CONTACT_CHANNELS_CONTENT.items.map((item, index) => (
          <li key={item.title} className={index % 2 === 0 ? styles.left : styles.right}>
            <a className={`${styles.card} ${TONES[index] ?? styles.mint}`} href={item.href}>
              <span className={styles.icon}>{ICONS[item.title]}</span>
              <span className={styles.copy}>
                <strong>{item.title}</strong>
                <p>{item.body}</p>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
