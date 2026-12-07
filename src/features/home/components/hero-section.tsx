/**
 * @fileoverview Home hero: video band, attachment layout, Oryzo-style pin scroll.
 * @module features/home/components/hero-section
 */

"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "@/components/ui/button";
import {
  HERO_CONTENT,
  HERO_LOGO_DOCK_AT,
  HERO_LOGO_SIZE,
  HERO_LOGO_SRC,
  HERO_VIDEO_SRC,
} from "@/features/home/lib/hero-content";
import { enableHomeScrollTriggerStability } from "@/features/home/lib/home-utils";
import layout from "@/styles/layout.module.css";
import styles from "@/features/home/components/hero-section.module.css";

gsap.registerPlugin(ScrollTrigger);
if (typeof window !== "undefined") {
  enableHomeScrollTriggerStability();
}

const HEADER_LOGO_ID = "dsca-header-logo";

/**
 * Hero mark image shared by the start slot and flying logo.
 *
 * @returns Optimized hero logo image.
 */
function HeroLogoMark() {
  return (
    <Image
      src={HERO_LOGO_SRC}
      alt="Dhaka Specialty Coffee Academy"
      width={HERO_LOGO_SIZE.width}
      height={HERO_LOGO_SIZE.height}
      priority
      unoptimized
      className={styles.flyerLogo}
    />
  );
}

/**
 * Full-bleed hero with left logo + glass location card, right course CTA,
 * and a scrubbed logo flight into the site header (white pill morphs in).
 *
 * @returns Landmark hero section for the home page.
 */
export function HeroSection() {
  const rootRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const startSlotRef = useRef<HTMLDivElement>(null);
  const flyerRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLParagraphElement>(null);
  const journeyRef = useRef<HTMLDivElement>(null);
  const [videoSrcReady, setVideoSrcReady] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) {
      return;
    }

    let idleId = 0;
    let timerId = 0;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === "function") {
      idleId = win.requestIdleCallback(
        () => setVideoSrcReady(true),
        { timeout: 1200 },
      );
    } else {
      timerId = window.setTimeout(() => setVideoSrcReady(true), 400);
    }

    return () => {
      if (idleId && typeof win.cancelIdleCallback === "function") {
        win.cancelIdleCallback(idleId);
      }
      if (timerId) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoSrcReady) {
      return;
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Seek before EOF so the decoder never paints the trailing blank frame.
    const LOOP_PAD_S = 0.12;

    /**
     * Plays or pauses the timelapse based on reduced-motion preference.
     */
    function syncPlayback(): void {
      if (!video) {
        return;
      }
      if (reduce.matches) {
        video.pause();
        return;
      }
      void video.play().catch(() => {
        // Autoplay can fail before a user gesture; muted + playsInline usually works.
      });
    }

    /**
     * Soft-loops before the file ends to avoid the one-frame blank flash.
     */
    function onTimeUpdate(): void {
      if (!video || reduce.matches) {
        return;
      }
      const { duration, currentTime } = video;
      if (!Number.isFinite(duration) || duration <= LOOP_PAD_S) {
        return;
      }
      if (currentTime >= duration - LOOP_PAD_S) {
        video.currentTime = 0.001;
      }
    }

    /** Fallback if EOF still fires (tab throttle / coarse timeupdate). */
    function onEnded(): void {
      if (!video || reduce.matches) {
        return;
      }
      video.currentTime = 0.001;
      void video.play().catch(() => undefined);
    }

    video.load();
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("ended", onEnded);
    syncPlayback();
    reduce.addEventListener("change", syncPlayback);
    return () => {
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("ended", onEnded);
      reduce.removeEventListener("change", syncPlayback);
    };
  }, [videoSrcReady]);

  useEffect(() => {
    const root = rootRef.current;
    const media = mediaRef.current;
    const overlay = overlayRef.current;
    const startSlot = startSlotRef.current;
    const flyer = flyerRef.current;
    const scrollHint = scrollHintRef.current;
    const journey = journeyRef.current;
    const headerLogo = document.getElementById(HEADER_LOGO_ID);

    if (
      !root ||
      !media ||
      !overlay ||
      !startSlot ||
      !flyer ||
      !headerLogo ||
      !journey
    ) {
      return;
    }

    const html = document.documentElement;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Pin+scrub stays on for phone/tablet; HomeView enables
    // ScrollTrigger ignoreMobileResize so URL-bar height changes
    // do not rebuild pins and yank scroll up.
    if (reduceMotion) {
      html.dataset.heroLogo = "docked";
      return () => {
        delete html.dataset.heroLogo;
      };
    }

    html.dataset.heroLogo = "flying";

    /**
     * Matches flyer to the visible start-slot footprint (width may be
     * height-capped on tablet — never size to a collapsed/over-wide box).
     */
    const sizeFlyer = (): void => {
      const w = startSlot.offsetWidth;
      const h = startSlot.offsetHeight;
      if (w <= 0) {
        return;
      }
      const fitted =
        h > 0 ? Math.min(w, h * (HERO_LOGO_SIZE.width / HERO_LOGO_SIZE.height)) : w;
      flyer.style.width = `${fitted}px`;
    };

    /**
     * Top-left of the flyer so it stays centered over the start slot.
     */
    const flyerStart = (): { x: number; y: number } => {
      const slot = startSlot.getBoundingClientRect();
      const fw = flyer.offsetWidth || slot.width;
      const fh = flyer.offsetHeight || slot.height;
      return {
        x: slot.left + (slot.width - fw) / 2,
        y: slot.top + (slot.height - fh) / 2,
      };
    };

    sizeFlyer();

    const wipeEls = root.querySelectorAll<HTMLElement>(`.${styles.wipe}`);
    const blurEls = root.querySelectorAll<HTMLElement>(`.${styles.blurLine}`);
    const journeyLines = journey.querySelectorAll<HTMLElement>(
      `.${styles.journeyLine}`,
    );
    const journeyGlow = journey.querySelector<HTMLElement>(
      `.${styles.journeyGlow}`,
    );

    let ctx: gsap.Context | null = null;
    const rafId = window.requestAnimationFrame(() => {
      ctx = gsap.context(() => {
      // Resolved after the timeline is built (logo time / total duration).
      let dockAtProgress = HERO_LOGO_DOCK_AT;

      // Soft scrub so a sudden flick never lands on an empty mid-frame.
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "+=115%",
          pin: true,
          scrub: 0.55,
          refreshPriority: 1,
          invalidateOnRefresh: true,
          onRefreshInit: sizeFlyer,
          onUpdate: (self) => {
            const docked = self.progress >= dockAtProgress;
            gsap.set(flyer, { opacity: docked ? 0 : 1 });
            html.dataset.heroLogo = docked ? "docked" : "flying";
          },
        },
      });

      // ——— Beat 1: intro clears while logo docks ———
      tl.fromTo(
        flyer,
        {
          x: () => flyerStart().x,
          y: () => flyerStart().y,
          scale: 1,
          opacity: 1,
        },
        {
          x: () => headerLogo.getBoundingClientRect().left,
          y: () => headerLogo.getBoundingClientRect().top,
          scale: () =>
            headerLogo.getBoundingClientRect().width /
            Math.max(flyer.offsetWidth, 1),
          duration: HERO_LOGO_DOCK_AT,
          ease: "power3.inOut",
          immediateRender: true,
        },
        0,
      );

      gsap.set(flyer, {
        backgroundColor: "rgba(255,255,255,0)",
        paddingTop: 0,
        paddingRight: 0,
        paddingBottom: 0,
        paddingLeft: 0,
        boxShadow: "0 0 0 0 rgba(0,0,0,0)",
      });
      tl.to(
        flyer,
        {
          backgroundColor: "rgba(255,255,255,1)",
          paddingTop: 6,
          paddingRight: 16,
          paddingBottom: 6,
          paddingLeft: 16,
          boxShadow: "0 14px 30px -14px rgba(0,0,0,0.5)",
          duration: 0.28,
          ease: "power2.in",
        },
        0.22,
      );

      if (wipeEls.length > 0) {
        tl.fromTo(
          wipeEls,
          { clipPath: "inset(0% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 100% 0%)",
            duration: 0.28,
            stagger: 0.06,
            ease: "power2.inOut",
          },
          0.04,
        );
      }

      if (blurEls.length > 0) {
        tl.fromTo(
          blurEls,
          { opacity: 1, filter: "blur(0px)" },
          {
            opacity: 0,
            filter: "blur(12px)",
            duration: 0.3,
            stagger: 0.05,
            ease: "power1.inOut",
          },
          0.06,
        );
      }

      if (scrollHint) {
        tl.to(scrollHint, { opacity: 0, duration: 0.1 }, 0);
      }

      // Soft forest field under the journey copy — never a dead void.
      tl.to(media, { filter: "blur(8px)", scale: 1.06, duration: 0.85 }, 0);
      tl.to(overlay, { opacity: 0.72, duration: 0.4, ease: "power1.in" }, 0);

      // ——— Beat 2: journey crossfades in early and HOLDS until pin end ———
      // Previous gap (wipe done → journey late → early exit) left a blank
      // green frame on fast scrolls. Overlap wipe + keep lines on screen.
      if (journeyGlow) {
        tl.fromTo(
          journeyGlow,
          { opacity: 0, scale: 0.7 },
          { opacity: 1, scale: 1, duration: 0.28, ease: "power2.out" },
          0.2,
        );
      }

      if (journeyLines.length > 0) {
        tl.fromTo(
          journeyLines,
          { opacity: 0, y: 36, filter: "blur(14px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.28,
            stagger: 0.07,
            ease: "power2.out",
          },
          0.22,
        );

        // Hold journey through the rest of the pin. Fading it out early left a
        // blank green frame on fast scrolls; unpin scrolls the hero away instead.
        tl.to(journeyLines, { opacity: 1, duration: 0.35 }, 0.55);
      }

      if (journeyGlow) {
        tl.to(journeyGlow, { opacity: 1, scale: 1, duration: 0.35 }, 0.55);
      }

      // Stay on the soft forest field — never ramp to a solid empty green.
      tl.to(overlay, { opacity: 0.78, duration: 0.35 }, 0.55);

      dockAtProgress = HERO_LOGO_DOCK_AT / Math.max(tl.duration(), 0.001);
      }, root);
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx?.revert();
      delete html.dataset.heroLogo;
    };
  }, []);

  return (
    <>
      <section
        ref={rootRef}
        className={styles.hero}
        aria-labelledby="hero-heading"
      >
        <div ref={mediaRef} className={styles.media}>
          <video
            ref={videoRef}
            className={styles.video}
            poster="/assets/hero-poster.webp"
            autoPlay
            muted
            playsInline
            preload="none"
            aria-hidden="true"
          >
            {videoSrcReady ? (
              <source src={HERO_VIDEO_SRC} type="video/mp4" />
            ) : null}
          </video>
        </div>
        <div className={styles.scrim} aria-hidden="true" />
        <div ref={overlayRef} className={styles.overlay} aria-hidden="true" />

        <div className={`${styles.stage} ${layout.g}`}>
          <div className={`${styles.inner} ${layout.in}`}>
            <div className={styles.leftCol}>
              <div
                ref={startSlotRef}
                className={styles.startSlot}
                aria-hidden="true"
              >
                <div className={styles.startLogo}>
                  <HeroLogoMark />
                </div>
              </div>

              <Link
                href={HERO_CONTENT.location.href}
                className={`${styles.locationCard} ${styles.wipe}`}
              >
                <span className={styles.locationCopy}>
                  {HERO_CONTENT.location.lines.map((line) => (
                    <span key={line} className={styles.locationLine}>
                      {line}
                    </span>
                  ))}
                </span>
                <span className={styles.locationArrow} aria-hidden="true">
                  →
                </span>
              </Link>
            </div>

            <div className={styles.rightCol}>
              <div className={styles.copy}>
                <p className={`${styles.eyebrow} ${styles.blurLine}`}>
                  {HERO_CONTENT.eyebrow}
                </p>
                <h1 id="hero-heading" className={styles.headline}>
                  <span className={`${styles.headlineRow} ${styles.blurLine}`}>
                    {HERO_CONTENT.title.line1}
                  </span>
                  <span className={`${styles.headlineRow} ${styles.blurLine}`}>
                    {HERO_CONTENT.title.line2Lead}{" "}
                    <span className={styles.accent}>
                      {HERO_CONTENT.title.line2Accent}
                    </span>
                  </span>
                  <span className={`${styles.headlineRow} ${styles.blurLine}`}>
                    {HERO_CONTENT.title.line3Lead}{" "}
                    <span className={styles.accent}>
                      {HERO_CONTENT.title.line3Accent}
                    </span>
                  </span>
                </h1>
                <p className={`${styles.subhead} ${styles.blurLine}`}>
                  {HERO_CONTENT.subhead}
                </p>
                <p className={`${styles.description} ${styles.blurLine}`}>
                  {HERO_CONTENT.description}
                </p>
              </div>

              <div className={`${styles.actions} ${styles.blurLine}`}>
                <Button href={HERO_CONTENT.primary.href}>
                  {HERO_CONTENT.primary.label}
                </Button>
                <Button href={HERO_CONTENT.secondary.href} variant="ghost">
                  {HERO_CONTENT.secondary.label}
                </Button>
              </div>
            </div>

            <p ref={scrollHintRef} className={styles.scrollHint}>
              {HERO_CONTENT.scrollHint}
            </p>
          </div>
        </div>

        <div
          ref={journeyRef}
          className={styles.journey}
          aria-hidden="true"
        >
          <div className={styles.journeyGlow} />
          {HERO_CONTENT.journey.lines.map((line) => (
            <p key={line.text} className={styles.journeyLine}>
              {line.text}{" "}
              <span className={styles.journeyAccent}>{line.accent}</span>
            </p>
          ))}
        </div>
      </section>

      <div
        ref={flyerRef}
        className={styles.flyer}
        data-hero-flyer
        aria-hidden="true"
      >
        <HeroLogoMark />
      </div>
    </>
  );
}
