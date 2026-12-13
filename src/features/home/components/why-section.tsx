"use client";
"use no memo";

/**
 * @fileoverview Why DSCA — pinned showcase: hero copy FLIP → card grow → strip → carousel.
 * @module features/home/components/why-section
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { WHY_CONTENT } from "@/features/home/lib/why-content";
import { onHomeViewportWidthChange } from "@/features/home/lib/home-utils";

import styles from "./why-section.module.css";

gsap.registerPlugin(ScrollTrigger);

const SLIDES = WHY_CONTENT.items;

type Metrics = {
  vw: number;
  vh: number;
  bigW: number;
  bigH: number;
  smW: number;
  smH: number;
  gap: number;
  cy: number;
};

type Delta = { x: number; y: number; s: number };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeInOut = gsap.parseEase("power2.inOut");
const easeOut3 = gsap.parseEase("power3.out");
const easeInOut3 = gsap.parseEase("power3.inOut");

/** Timeline lengths matching the Claude showcase HTML (in “seconds”). */
const INTRO_DUR = 1.3;
const COPY_AT = 0.3;
const COPY_DUR = 1.4;
const STRIP_AT = 1.7;
const STRIP_DUR = 0.9;
const STRIP_END = STRIP_AT + STRIP_DUR;
/** After the last image is in the frame, side cards leave to the left. */
const EXIT_DUR = 0.75;
/** Last framed image scales up until the next section. */
const ZOOM_DUR = 1.45;

/** Same frame geometry as the Oryzo layout. The box never scales. */
function getMetrics(): Metrics {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  // Phone + tablet: stacked layout. Phone = container-wide frame; tablet = smaller centered.
  if (vw < 1024) {
    const bigW = vw < 768 ? vw * 0.88 : Math.min(vw * 0.52, 400);
    const bigH = Math.min(vh * 0.48, vw < 768 ? 560 : bigW / 0.72);
    const smH = bigH * 0.28;
    const smW = smH * 0.76;
    return { vw, vh, bigW, bigH, smW, smH, gap: 10, cy: vh * 0.62 };
  }

  // Laptop / short desktop (typical 14" ~1366×768): clear the floating nav,
  // keep peeks below settled copy, and use a wider focus box than the skinny default.
  const laptopOrShort = vw < 1280 || vh < 900;
  const navClear = laptopOrShort ? 112 : 96;
  const bottomClear = laptopOrShort ? 56 : 48;
  const maxH = Math.max(260, vh - navClear - bottomClear);
  const bigH = Math.min(
    vh * (laptopOrShort ? 0.62 : 0.78),
    laptopOrShort ? 520 : 760,
    maxH,
  );
  const bigW = Math.min(
    bigH * (laptopOrShort ? 0.84 : 0.68),
    vw * (laptopOrShort ? 0.4 : 0.32),
  );
  const smH = bigH * 0.3;
  const smW = smH * 0.76;
  const cy = Math.min(
    Math.max(vh * (laptopOrShort ? 0.56 : 0.5), navClear + bigH / 2),
    vh - bottomClear - bigH / 2,
  );
  return { vw, vh, bigW, bigH, smW, smH, gap: 10, cy };
}

function carouselDur(n: number) {
  return Math.max(n - 1, 1) * 1.05;
}

function totalDuration(n: number) {
  return STRIP_END + carouselDur(n) + EXIT_DUR + ZOOM_DUR;
}

/** Linear filmstrip — no per-card pause, so the frame tracks the finger. */
function focusAtTime(time: number, n: number) {
  if (n <= 1 || time <= STRIP_END) return 0;
  return clamp((time - STRIP_END) / carouselDur(n)) * (n - 1);
}

/**
 * Pinned Why DSCA journey matching the showcase scroll prototype.
 */
export function WhySection() {
  const stageRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLParagraphElement>(null);
  const dashRef = useRef<HTMLDivElement>(null);
  const reelRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const slideImgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dimRefs = useRef<(HTMLDivElement | null)[]>([]);

  useLayoutEffect(() => {
    let alive = true;
    const stage = stageRef.current;
    const copy = copyRef.current;
    const track = trackRef.current;
    const frame = frameRef.current;
    const tag = tagRef.current;
    const dash = dashRef.current;
    const reel = reelRef.current;
    const hint = hintRef.current;
    if (!stage || !copy || !track || !frame || !tag || !dash || !reel || !hint) return;

    const stageEl: HTMLElement = stage;
    const copyEl: HTMLDivElement = copy;
    const trackEl: HTMLDivElement = track;
    const frameEl: HTMLDivElement = frame;
    const tagEl: HTMLParagraphElement = tag;
    const dashEl: HTMLDivElement = dash;
    const reelEl: HTMLDivElement = reel;
    const hintEl: HTMLDivElement = hint;

    const copyEls = [
      eyebrowRef.current,
      headlineRef.current,
      subRef.current,
      ctaRef.current,
    ].filter(Boolean) as HTMLElement[];

    const cards = cardRefs.current.filter(Boolean) as HTMLButtonElement[];
    if (cards.length !== SLIDES.length || copyEls.length !== 4) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = cards.length;
    const dur = totalDuration(n);
    const travel = carouselDur(n);
    const stepAt = cards.map(
      (_, i) => STRIP_END + (n <= 1 ? 0 : (i / (n - 1)) * travel),
    );

    let M = getMetrics();
    let deltas: Delta[] = copyEls.map(() => ({ x: 0, y: 0, s: 1 }));
    let ctaMotion: {
      x0: number;
      y0: number;
      w0: number;
      x1: number;
      y1: number;
      w1: number;
      labelW: number;
    } | null = null;
    let st: ScrollTrigger | null = null;
    let introSealed = false;
    let copySealed = false;

    function anchorX() {
      return M.vw / 2;
    }

    function sizeStage() {
      const { smW, smH, bigW, bigH, cy } = M;
      const focusX = anchorX();
      const pad = 6;
      const left = focusX - bigW / 2;
      const top = cy - bigH / 2;
      // Keep the pinned stage flush with the viewport so the next section
      // never peeks under the bottom edge.
      stageEl.style.height = `${window.innerHeight}px`;
      stageEl.style.minHeight = `${window.innerHeight}px`;
      frameEl.style.width = `${bigW}px`;
      frameEl.style.height = `${bigH}px`;
      frameEl.style.left = `${left}px`;
      frameEl.style.top = `${top}px`;
      dashEl.style.width = `${bigW + pad * 2}px`;
      dashEl.style.height = `${bigH + pad * 2}px`;
      dashEl.style.left = `${left - pad}px`;
      dashEl.style.top = `${top - pad}px`;
      slideRefs.current.forEach((slide) => {
        if (!slide) return;
        slide.style.width = `${bigW}px`;
        slide.style.height = `${bigH}px`;
      });
      cards.forEach((card) => {
        card.style.width = `${smW}px`;
        card.style.height = `${smH}px`;
      });
      trackEl.style.transformOrigin = `${focusX}px ${cy}px`;
    }

    function layout(
      intro: number,
      strip: number,
      t: number,
      exit = 0,
      zoom = 0,
    ) {
      const { smW, bigW, gap, cy } = M;
      const frameLeft = anchorX() - bigW / 2;
      const step = smW + gap;

      reelEl.style.transform = `translate3d(${(-t * bigW).toFixed(1)}px,0,0)`;
      const framed = Math.max(0, Math.min(n - 1, Math.round(t)));
      if (tagEl.dataset.index !== String(framed)) {
        tagEl.dataset.index = String(framed);
        tagEl.textContent = SLIDES[framed].tag;
      }
      frameEl.style.transform = "none";
      dashEl.style.transform = "none";
      trackEl.style.transform = "none";
      reelEl.style.clipPath = "none";

      slideImgRefs.current.forEach((img, i) => {
        if (!img) return;
        const scale = i === n - 1 ? lerp(1, 1.45, zoom) : 1;
        img.style.transform = `scale(${scale})`;
        if (i === 0) {
          const blur = (1 - intro) * 16;
          img.style.filter = blur > 0.35 ? `blur(${blur.toFixed(2)}px)` : "none";
        }
      });

      if (intro < 1) {
        introSealed = false;
        // All sizes: copy first. Blurry frame fades in over the type on scroll.
        frameEl.style.opacity = String(intro);
        dashEl.style.opacity = String(clamp(intro * 1.25));
      } else if (!introSealed) {
        introSealed = true;
        frameEl.style.opacity = "1";
        dashEl.style.opacity = "1";
      }

      const y = cy - M.smH / 2;
      const frameRight = frameLeft + bigW;
      // The first image is already in the frame. Every later image, including
      // the last, enters from the right. The last one stays once it is framed.
      const enterShift = (1 - strip) * M.vw * 0.48;
      const leave = exit * (M.vw + smW + gap);
      for (let i = 0; i < n; i++) {
        const d = i - t;
        const baseX =
          d < 0
            ? frameLeft - gap - smW + (d + 1) * step
            : frameRight + gap + (d - 1) * step;
        const x = baseX + (i === 0 ? 0 : enterShift) - (i === n - 1 ? 0 : leave);
        const right = x + smW;
        const visible = Math.min(right, M.vw) - Math.max(x, 0);
        const edgeSliver = visible < smW * 0.22;
        const offLeft = right < 4;
        // Laptop + desktop match commit 4ea8ae4: left peeks stay on screen.
        // Phone + tablet were already not hiding cards under the stacked copy.
        const show = strip > 0.02 && !edgeSliver && !offLeft;
        const card = cards[i];
        card.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        card.style.opacity = show ? (strip * (1 - exit)).toFixed(3) : "0";
        card.style.pointerEvents =
          show && strip > 0.6 && exit < 0.2 ? "auto" : "none";
      }
      // Center frame accepts left/right drag once the strip is live.
      frameEl.style.pointerEvents =
        strip > 0.45 && exit < 0.2 ? "auto" : "none";
    }

    function applyCopy(copyT: number) {
      const e = easeInOut3(copyT);
      copyEls.forEach((el, i) => {
        if (el === ctaRef.current) return;
        const d = deltas[i];
        el.style.transform = `translate(${d.x * e}px, ${d.y * e}px) scale(${lerp(1, d.s, e)})`;
        el.style.transformOrigin = "0 0";
      });
      applyCtaMotion(e);
    }

    function applyTime(time: number) {
      const intro =
        time >= INTRO_DUR ? 1 : easeInOut(clamp(time / INTRO_DUR));
      const strip =
        time >= STRIP_END ? 1 : easeOut3(clamp((time - STRIP_AT) / STRIP_DUR));
      const copyT =
        time >= COPY_AT + COPY_DUR
          ? 1
          : clamp((time - COPY_AT) / COPY_DUR);
      const carouselEnd = STRIP_END + travel;
      const afterCarousel = time - carouselEnd;
      const exit =
        afterCarousel <= 0
          ? 0
          : easeInOut(clamp(afterCarousel / EXIT_DUR));
      const zoom =
        afterCarousel <= EXIT_DUR
          ? 0
          : easeInOut(clamp((afterCarousel - EXIT_DUR) / ZOOM_DUR));
      const focus = focusAtTime(Math.min(time, carouselEnd), n);
      layout(intro, strip, focus, exit, zoom);
      if (copyT < 1) {
        if (copySealed) {
          copyEl.classList.remove(styles.copyFinal);
          copyEl.style.top = "";
          copyEl.style.left = "";
          copyEl.style.maxWidth = "";
          copyEl.style.transform = "";
          resetSettledCta();
          clearCtaMotionStyles();
        }
        copySealed = false;
        applyCopy(copyT);
      } else if (!copySealed) {
        copySealed = true;
        // Keep settled CSS so eyebrow/title/sub/cta/frame gaps stay real.
        copyEl.classList.add(styles.copyFinal);
        copyEls.forEach((el) => {
          el.style.transform = "";
        });
        if (M.vw >= 1024) {
          placeSettledCopy();
        } else {
          copyEl.style.top = "";
          copyEl.style.left = "";
          copyEl.style.maxWidth = "";
          copyEl.style.transform = "";
          resetSettledCta();
          if (M.vw < 768) paintCtaArrow();
        }
      }
      if (time > STRIP_END) {
        hintEl.style.opacity = String(1 - clamp((time - STRIP_END) / 0.35));
      } else if (hintEl.style.opacity !== "1") {
        hintEl.style.opacity = "1";
      }
    }

    /** Desktop keeps the 5vw inset from the first measured frame through the scroll. */
    function lockDesktopCopyPad() {
      if (window.innerWidth < 1280) {
        copyEl.style.padding = "";
        return;
      }
      copyEl.style.padding = "0 5vw";
    }

    /** Pull the settled button back into the left column. */
    function resetSettledCta() {
      const cta = ctaRef.current;
      if (!cta) return;
      if (cta.parentElement !== copyEl) copyEl.appendChild(cta);
      cta.style.position = "";
      cta.style.left = "";
      cta.style.top = "";
      cta.style.marginTop = "";
      cta.style.zIndex = "";
      cta.style.transform = "";
    }

    /** Drop inline morph styles so the hero pill or the arrow class can own the look. */
    function clearCtaMotionStyles() {
      const wrap = ctaRef.current;
      if (!wrap) return;
      wrap.classList.remove(styles.ctaArrow);
      wrap.style.width = "";
      wrap.style.height = "";
      wrap.style.display = "";
      wrap.style.justifyContent = "";
      wrap.style.transform = "";
      const link = wrap.querySelector("a");
      if (!(link instanceof HTMLElement)) return;
      link.style.boxSizing = "";
      link.style.width = "";
      link.style.minWidth = "";
      link.style.maxWidth = "";
      link.style.height = "";
      link.style.minHeight = "";
      link.style.overflow = "";
      link.style.paddingLeft = "";
      link.style.paddingRight = "";
      link.style.gap = "";
      link.style.justifyContent = "";
      const label = link.querySelector("span");
      if (!(label instanceof HTMLElement)) return;
      label.style.overflow = "";
      label.style.whiteSpace = "";
      label.style.minWidth = "";
      label.style.maxWidth = "";
      label.style.opacity = "";
      label.style.flex = "";
    }

    /** Lock the CTA as the circular arrow. The label stays available to assistive tech. */
    function paintCtaArrow() {
      clearCtaMotionStyles();
      ctaRef.current?.classList.add(styles.ctaArrow);
    }

    /**
     * Shrink the pill toward its arrow while the right edge travels to the
     * settled spot. The wrap keeps its starting width so the centered column
     * does not reflow under the transform.
     */
    function applyCtaMotion(e: number) {
      const wrap = ctaRef.current;
      const motion = ctaMotion;
      if (!wrap) return;
      if (M.vw >= 768) {
        clearCtaMotionStyles();
        const index = copyEls.indexOf(wrap);
        const delta = deltas[index];
        if (!delta) return;
        wrap.style.transform = `translate(${delta.x * e}px, ${delta.y * e}px) scale(${lerp(1, delta.s, e)})`;
        wrap.style.transformOrigin = "0 0";
        return;
      }
      if (!motion) return;
      if (e <= 0.001) {
        clearCtaMotionStyles();
        return;
      }
      const link = wrap.querySelector("a");
      const label = link?.querySelector("span");
      if (!(link instanceof HTMLElement)) return;
      const currentW = lerp(motion.w0, motion.w1, e);
      const right0 = motion.x0 + motion.w0;
      const right1 = motion.x1 + motion.w1;
      const tx = (right1 - right0) * e;
      const ty = (motion.y1 - motion.y0) * e;
      wrap.style.width = `${motion.w0}px`;
      wrap.style.display = "flex";
      wrap.style.justifyContent = "flex-end";
      wrap.style.transformOrigin = "0 0";
      wrap.style.transform = `translate(${tx}px, ${ty}px)`;
      link.style.boxSizing = "border-box";
      link.style.width = `${currentW}px`;
      link.style.minWidth = "0";
      link.style.maxWidth = `${currentW}px`;
      link.style.overflow = "hidden";
      link.style.paddingLeft = `${lerp(30, 0, e)}px`;
      link.style.paddingRight = `${lerp(10, 0, e)}px`;
      link.style.gap = `${lerp(14, 0, e)}px`;
      link.style.justifyContent = e > 0.9 ? "center" : "flex-end";
      if (label instanceof HTMLElement) {
        const fade = Math.max(0, 1 - e / 0.65);
        label.style.flex = "0 1 auto";
        label.style.overflow = "hidden";
        label.style.whiteSpace = "nowrap";
        label.style.minWidth = "0";
        label.style.maxWidth = `${fade * motion.labelW}px`;
        label.style.opacity = String(fade);
      }
    }

    /**
     * Park the full button on the right of the frame, on the same line as the title.
     * It lives on the stage so the frame cannot cover it. Phones keep the arrow instead.
     */
    function placeSettledCta() {
      const cta = ctaRef.current;
      const headline = headlineRef.current;
      if (!cta || M.vw < 1024) {
        resetSettledCta();
        if (M.vw < 768) paintCtaArrow();
        return;
      }
      clearCtaMotionStyles();
      if (cta.parentElement !== stageEl) stageEl.appendChild(cta);
      const stageBox = stageEl.getBoundingClientRect();
      const frameRight = anchorX() + M.bigW / 2;
      const btnH = cta.offsetHeight;
      const btnW = cta.offsetWidth;
      let left = frameRight + 72;
      const maxLeft = M.vw - 16 - btnW;
      if (left > maxLeft) left = Math.max(16, maxLeft);
      let top = M.cy - btnH / 2;
      if (headline) {
        const hb = headline.getBoundingClientRect();
        top = hb.top - stageBox.top + (hb.height - btnH) / 2;
      }
      const minTop = 72;
      const maxTop = M.vh - btnH - 16;
      if (top < minTop) top = minTop;
      if (top > maxTop) top = maxTop;
      cta.style.position = "absolute";
      cta.style.marginTop = "0";
      cta.style.zIndex = "40";
      cta.style.transform = "none";
      cta.style.left = `${left}px`;
      cta.style.top = `${top}px`;
    }

    /** Oryzo settled type: upper-left, just above the thumbnail row. */
    function placeSettledCopy() {
      if (M.vw < 1024) {
        placeSettledCta();
        return;
      }
      const cta = ctaRef.current;
      if (cta) {
        cta.style.position = "absolute";
        cta.style.marginTop = "0";
      }
      lockDesktopCopyPad();
      copyEl.style.transform = "none";
      copyEl.style.maxWidth = "";
      const thumbTop = M.cy - M.smH / 2;
      const copyH = copyEl.getBoundingClientRect().height;
      const tight = M.vw < 1280 || M.vh < 900;
      const gap = tight ? 20 : 14;
      const minTop = tight ? 96 : 76;
      // Sit above the peeks without climbing into the floating nav.
      copyEl.style.top = `${Math.max(minTop, thumbTop - copyH - gap)}px`;
      placeSettledCta();
    }

    function measureCopy() {
      lockDesktopCopyPad();
      copyEls.forEach((el) => {
        el.style.transform = "";
      });
      copyEl.classList.remove(styles.copyFinal);
      resetSettledCta();
      clearCtaMotionStyles();
      copyEl.style.top = "";
      copyEl.style.left = "";
      copyEl.style.maxWidth = "";
      copyEl.style.transform = "";
      const base = stageEl.getBoundingClientRect();
      const r = (el: HTMLElement) => {
        const b = el.getBoundingClientRect();
        return {
          x: b.left - base.left,
          y: b.top - base.top,
          w: b.width,
        };
      };
      const a = copyEls.map(r);
      const ctaIndex = copyEls.findIndex((el) => el === ctaRef.current);
      const label = ctaRef.current?.querySelector("a span");
      const labelW =
        label instanceof HTMLElement ? label.getBoundingClientRect().width : 0;
      M = getMetrics();
      copyEl.classList.add(styles.copyFinal);
      if (M.vw < 768) paintCtaArrow();
      copyEl.style.top = "";
      copyEl.style.left = "";
      copyEl.style.maxWidth = "";
      copyEl.style.transform = "";

      if (M.vw < 1024) {
        const copyBottom = copyEl.getBoundingClientRect().bottom - base.top;
        const gap = 20;
        const hintRoom = 36;
        const avail = M.vh - copyBottom - gap - hintRoom;
        const bigW =
          M.vw < 768 ? M.vw * 0.88 : Math.min(M.vw * 0.52, 400);
        let bigH = M.bigH;
        if (avail > 120 && bigH > avail) bigH = avail;
        const frameTop = Math.min(copyBottom + gap, M.vh - bigH - hintRoom);
        const smH = bigH * 0.28;
        M = {
          ...M,
          bigW,
          bigH,
          smW: smH * 0.76,
          smH,
          cy: frameTop + bigH / 2,
        };
      } else {
        placeSettledCopy();
      }

      const b = copyEls.map(r);
      if (ctaIndex >= 0) {
        ctaMotion = {
          x0: a[ctaIndex].x,
          y0: a[ctaIndex].y,
          w0: a[ctaIndex].w,
          x1: b[ctaIndex].x,
          y1: b[ctaIndex].y,
          w1: b[ctaIndex].w,
          labelW,
        };
      }
      copyEl.classList.remove(styles.copyFinal);
      resetSettledCta();
      clearCtaMotionStyles();
      copyEl.style.top = "";
      copyEl.style.left = "";
      copyEl.style.maxWidth = "";
      copyEl.style.transform = "";
      return copyEls.map((_, i) => ({
        x: b[i].x - a[i].x,
        y: b[i].y - a[i].y,
        s: a[i].w ? b[i].w / a[i].w : 1,
      }));
    }

    function build() {
      if (!alive) return;
      st?.kill();
      st = null;

      if (reduce) {
        M = getMetrics();
        copyEl.classList.add(styles.copyFinal);
        copyEl.style.top = "";
        copyEl.style.left = "";
        copyEl.style.maxWidth = "";
        copyEl.style.transform = "";
        placeSettledCopy();
        sizeStage();
        layout(1, 1, 0);
        applyCopy(1);
        hintEl.style.opacity = "0";
        return;
      }

      deltas = measureCopy();
      introSealed = false;
      copySealed = false;
      sizeStage();

      st = ScrollTrigger.create({
        trigger: stageEl,
        start: "top top",
        end: () => `+=${window.innerHeight * 7.5}`,
        pin: true,
        scrub: true,
        refreshPriority: -1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          applyTime(self.progress * dur);
        },
        onRefresh: (self) => {
          applyTime(self.progress * dur);
        },
      });

      ScrollTrigger.refresh();
      applyTime(st.progress * dur);
    }

    const onCardClick = (i: number) => () => {
      if (reduce || !st) {
        layout(1, 1, i);
        applyCopy(1);
        return;
      }
      const y =
        st.start + (stepAt[i] / dur) * (st.end - st.start);
      window.scrollTo({ top: y, behavior: "smooth" });
    };

    const clickHandlers = cards.map((c, i) => {
      const handler = onCardClick(i);
      c.addEventListener("click", handler);
      return handler;
    });

    /** Scroll range for the framed carousel (strip done → last slide). */
    const carouselScrollBounds = () => {
      if (!st) return { min: 0, max: 0 };
      const range = st.end - st.start;
      return {
        min: st.start + (STRIP_END / dur) * range,
        max: st.start + ((STRIP_END + travel) / dur) * range,
      };
    };

    let pointerId = -1;
    let tracking = false;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let startScroll = 0;
    let reduceFocus = 0;

    const onFramePointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      tracking = true;
      dragging = false;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      startScroll = st?.scroll() ?? window.scrollY;
      reduceFocus = focusAtTime(
        st ? (st.progress * dur) : STRIP_END,
        n,
      );
    };

    const onFramePointerMove = (event: PointerEvent) => {
      if (!tracking || event.pointerId !== pointerId) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (!dragging) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          tracking = false;
          return;
        }
        dragging = true;
        try {
          frameEl.setPointerCapture(event.pointerId);
        } catch {
          // Pointer capture unavailable for this event.
        }
      }

      // Swipe left → next slide. One frame width ≈ one step.
      const slideDelta = -dx / Math.max(M.bigW, 1);

      if (reduce || !st) {
        const next = clamp(reduceFocus + slideDelta, 0, Math.max(n - 1, 0));
        layout(1, 1, next);
        applyCopy(1);
        return;
      }

      const { min, max } = carouselScrollBounds();
      const span = Math.max(max - min, 1);
      const base = clamp(startScroll, min, max);
      const next = clamp(
        base + (slideDelta / Math.max(n - 1, 1)) * span,
        min,
        max,
      );
      st.scroll(next);
    };

    const endFramePointer = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      tracking = false;
      dragging = false;
      pointerId = -1;
      if (frameEl.hasPointerCapture?.(event.pointerId)) {
        frameEl.releasePointerCapture(event.pointerId);
      }
    };

    frameEl.addEventListener("pointerdown", onFramePointerDown);
    frameEl.addEventListener("pointermove", onFramePointerMove);
    frameEl.addEventListener("pointerup", endFramePointer);
    frameEl.addEventListener("pointercancel", endFramePointer);

    // Width-only: ignore URL-bar height changes that fire `resize` on scroll.
    const stopWidthWatch = onHomeViewportWidthChange(() => {
      if (alive) build();
    });

    const boot = () => {
      if (!alive) return;
      build();
    };

    if ("fonts" in document) {
      void document.fonts.ready.then(boot);
    } else {
      boot();
    }
    window.addEventListener("load", boot, { once: true });

    return () => {
      alive = false;
      stopWidthWatch();
      window.removeEventListener("load", boot);
      frameEl.removeEventListener("pointerdown", onFramePointerDown);
      frameEl.removeEventListener("pointermove", onFramePointerMove);
      frameEl.removeEventListener("pointerup", endFramePointer);
      frameEl.removeEventListener("pointercancel", endFramePointer);
      cards.forEach((c, i) => {
        c.removeEventListener("click", clickHandlers[i]);
      });
      st?.kill();
      st = null;
    };
  }, []);

  return (
    <section
      ref={stageRef}
      className={styles.stage}
      aria-labelledby="why-headline"
    >
      <div ref={copyRef} className={styles.copy}>
        <p ref={eyebrowRef} className={styles.eyebrow}>
          {WHY_CONTENT.eyebrow}
        </p>
        <h2 ref={headlineRef} id="why-headline" className={styles.headline}>
          {WHY_CONTENT.title}
        </h2>
        <p ref={subRef} className={styles.sub}>
          {WHY_CONTENT.supportLines.map((line) => (
            <span key={line} className={styles.subLine}>
              {line}
            </span>
          ))}
        </p>
        <div ref={ctaRef} className={styles.ctaWrap}>
          <Button href={WHY_CONTENT.cta.href}>{WHY_CONTENT.cta.label}</Button>
        </div>
      </div>

      <div ref={trackRef} className={styles.track}>
        {SLIDES.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            className={styles.card}
            aria-label={slide.title}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
          >
            <div
              ref={(el) => {
                mediaRefs.current[i] = el;
              }}
              className={styles.media}
              style={{ backgroundImage: `url('${slide.image}')` }}
            />
            <div
              ref={(el) => {
                dimRefs.current[i] = el;
              }}
              className={styles.dim}
              aria-hidden
            />
          </button>
        ))}

        <div ref={dashRef} className={styles.dash} aria-hidden />
        <div ref={frameRef} className={styles.frame}>
          <div ref={reelRef} className={styles.reel} aria-hidden>
            {SLIDES.map((slide, i) => (
              <div
                key={slide.id}
                className={styles.slide}
                ref={(el) => {
                  slideRefs.current[i] = el;
                }}
              >
                <div
                  className={styles.slideImg}
                  ref={(el) => {
                    slideImgRefs.current[i] = el;
                  }}
                  style={{ backgroundImage: `url('${slide.image}')` }}
                />
              </div>
            ))}
          </div>
          <p ref={tagRef} className={styles.frameTag}>
            {SLIDES[0].tag}
          </p>
        </div>
      </div>

      <div ref={hintRef} className={styles.hint} aria-hidden>
        <span className={styles.hintIcon}>⌄</span>
        Scroll to continue
      </div>
    </section>
  );
}
