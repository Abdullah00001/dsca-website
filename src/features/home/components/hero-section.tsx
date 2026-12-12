/**
 * @fileoverview Home hero: video band, attachment layout, Oryzo-style pin scroll.
 * @module features/home/components/hero-section
 */

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  HERO_CONTENT,
  HERO_LOGO_DOCK_AT,
  HERO_LOGO_SIZE,
  HERO_LOGO_SRC,
  HERO_POSTER_SRC,
  HERO_VIDEO_SRC,
} from "@/features/home/lib/hero-content";
import { enableHomeScrollTriggerStability } from "@/features/home/lib/home-utils";
import layout from "@/styles/layout.module.css";
import styles from "@/features/home/components/hero-section.module.css";

const HEADER_LOGO_ID = "dsca-header-logo";

type NetworkInformationLike = {
  saveData?: boolean;
  effectiveType?: string;
};

/**
 * Whether the hero should attach the timelapse (good link, motion OK).
 */
function canLoadHeroVideo(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }
  const connection = (
    navigator as Navigator & { connection?: NetworkInformationLike }
  ).connection;
  if (connection?.saveData) {
    return false;
  }
  const type = connection?.effectiveType;
  if (type === "slow-2g" || type === "2g" || type === "3g") {
    return false;
  }
  return true;
}

/**
 * Flying logo mark as a CSS background (not an img element).
 * Late-mounted next/image was stealing mobile LCP from the poster
 * (Lighthouse: flyerLogo load-delay ~80% of a 6–9s LCP).
 *
 * @returns Decorative brand mark for the fixed flyer shell.
 */
function HeroFlyerMark() {
  return (
    <span
      className={styles.flyerLogo}
      style={{ backgroundImage: `url(${HERO_LOGO_SRC})` }}
      role="img"
      aria-label="Dhaka Specialty Coffee Academy"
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
  const [videoPlaying, setVideoPlaying] = useState(false);
  /** Flyer mounts after GSAP so it cannot steal mobile LCP from the poster/slot. */
  const [flyerReady, setFlyerReady] = useState(false);

  useEffect(() => {
    if (!canLoadHeroVideo()) {
      return;
    }

    let idleId = 0;
    let timerId = 0;
    const win = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        opts?: { timeout: number },
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === "function") {
      idleId = win.requestIdleCallback(() => setVideoSrcReady(true), {
        timeout: 1200,
      });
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
        setVideoPlaying(false);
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

    function onPlaying(): void {
      setVideoPlaying(true);
    }

    video.load();
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("ended", onEnded);
    video.addEventListener("playing", onPlaying);
    syncPlayback();
    reduce.addEventListener("change", syncPlayback);
    return () => {
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("playing", onPlaying);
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

    if (reduceMotion) {
      html.dataset.heroLogo = "docked";
      return () => {
        delete html.dataset.heroLogo;
      };
    }

    // Phone layouts hide the resting logo and use the header mark instead.
    // Skipping the pin journey here keeps the headline as an early text LCP
    // (GSAP boot was adding ~5s render-delay on Slow-4G).
    const phoneHero = window.matchMedia("(max-width: 767px)").matches;
    if (phoneHero) {
      return;
    }

    // Leave data-hero-logo unset at rest so the in-slot startLogo paints
    // and the fixed flyer stays opacity 0 (avoids stealing mobile LCP).
    let cancelled = false;
    let ctx: { revert: () => void } | null = null;
    let rafId = 0;
    let idleId = 0;
    let timerId = 0;

    const win = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        opts?: { timeout: number },
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    // Boot the pin timeline ASAP — a long idle deferral delayed the headline
    // LCP (text render-delay ~5s on mobile Slow-4G once the logo was hidden).
    const afterPaint = (): Promise<void> =>
      new Promise((resolve) => {
        if (typeof win.requestIdleCallback === "function") {
          idleId = win.requestIdleCallback(() => resolve(), { timeout: 120 });
        } else {
          timerId = window.setTimeout(resolve, 50);
        }
      });

    void (async () => {
      await afterPaint();
      if (cancelled) {
        return;
      }
      const gsapMod = await import("gsap");
      const stMod = await import("gsap/ScrollTrigger");
      if (cancelled) {
        return;
      }
      const gsap = gsapMod.default;
      const { ScrollTrigger } = stMod;
      gsap.registerPlugin(ScrollTrigger);
      enableHomeScrollTriggerStability();
      setFlyerReady(true);
      // Wait for React to commit the flyer mark before measuring / pinning.
      await new Promise<void>((resolve) => {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => resolve());
        });
      });
      if (cancelled) {
        return;
      }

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
          h > 0
            ? Math.min(w, h * (HERO_LOGO_SIZE.width / HERO_LOGO_SIZE.height))
            : w;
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

      rafId = window.requestAnimationFrame(() => {
        if (cancelled) {
          return;
        }
        ctx = gsap.context(() => {
          let dockAtProgress = HERO_LOGO_DOCK_AT;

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
                const resting = self.progress < 0.002;
                const docked = self.progress >= dockAtProgress;
                // Opacity 0 at rest → excluded from LCP; scroll stops LCP updates.
                gsap.set(flyer, {
                  opacity: resting || docked ? 0 : 1,
                });
                if (docked) {
                  html.dataset.heroLogo = "docked";
                } else if (resting) {
                  delete html.dataset.heroLogo;
                } else {
                  html.dataset.heroLogo = "flying";
                }
              },
            },
          });

          tl.fromTo(
            flyer,
            {
              x: () => flyerStart().x,
              y: () => flyerStart().y,
              scale: 1,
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
          gsap.set(flyer, { opacity: 0 });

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

          tl.to(media, { filter: "blur(8px)", scale: 1.06, duration: 0.85 }, 0);
          tl.to(
            overlay,
            { opacity: 0.72, duration: 0.4, ease: "power1.in" },
            0,
          );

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

            tl.to(journeyLines, { opacity: 1, duration: 0.35 }, 0.55);
          }

          if (journeyGlow) {
            tl.to(journeyGlow, { opacity: 1, scale: 1, duration: 0.35 }, 0.55);
          }

          tl.to(overlay, { opacity: 0.78, duration: 0.35 }, 0.55);

          dockAtProgress = HERO_LOGO_DOCK_AT / Math.max(tl.duration(), 0.001);
        }, root);
        ScrollTrigger.refresh();
      });
    })();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      if (idleId && typeof win.cancelIdleCallback === "function") {
        win.cancelIdleCallback(idleId);
      }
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
          {/* Plain img so preload href matches and LCP sees a real full-bleed element. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HERO_POSTER_SRC}
            alt=""
            fetchPriority="high"
            decoding="async"
            width={1920}
            height={1080}
            className={styles.poster}
          />
          <video
            ref={videoRef}
            className={`${styles.video} ${videoPlaying ? styles.videoPlaying : styles.videoIdle}`}
            poster={HERO_POSTER_SRC}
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
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className={styles.startLogo}
                  src={HERO_LOGO_SRC}
                  alt=""
                  width={HERO_LOGO_SIZE.width}
                  height={HERO_LOGO_SIZE.height}
                  decoding="async"
                />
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
        {flyerReady ? <HeroFlyerMark /> : null}
      </div>
    </>
  );
}
