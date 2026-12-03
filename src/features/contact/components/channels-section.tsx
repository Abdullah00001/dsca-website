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

const ROCKET_SRC = "/assets/rocket.webp";
const ROCKET_ANGLE = 90;
const TONES = [styles.mint, styles.forest, styles.gold, styles.paper] as const;

const ICONS: Record<(typeof CONTACT_CHANNELS_CONTENT.items)[number]["title"], ReactNode> = {
  WhatsApp: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12.04 2a9.9 9.9 0 0 0-8.49 15L2 22l5.14-1.35A9.9 9.9 0 1 0 12.04 2zm0 18.1a8.18 8.18 0 0 1-4.17-1.14l-.3-.18-3.05.8.81-2.97-.2-.31a8.18 8.18 0 1 1 7.01 3.8zm4.49-6.13c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.17.25-.63.8-.78.97-.14.16-.29.18-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.22-1.46-1.37-1.7-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.17 0-.43.06-.66.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.54c.13.17 1.73 2.64 4.19 3.7.59.25 1.04.4 1.4.51.59.19 1.12.16 1.54.1.47-.07 1.46-.6 1.66-1.17.21-.58.21-1.07.15-1.17-.07-.11-.23-.17-.47-.29z"
      />
    </svg>
  ),
  Phone: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z"
      />
    </svg>
  ),
  Visit: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"
      />
    </svg>
  ),
  Email: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"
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
