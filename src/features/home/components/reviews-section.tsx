/**
 * @fileoverview Home student reviews — full-bleed card marquee.
 * @module features/home/components/reviews-section
 */

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { REVIEWS_CONTENT, type ReviewItem } from "@/features/home/lib/reviews-content";
import { formatGoogleRating } from "@/libs/google-rating";
import {
  reviewAuthorKey,
  type GoogleReviewSummary,
} from "@/libs/google-reviews";
import layout from "@/styles/layout.module.css";
import styles from "@/features/home/components/reviews-section.module.css";

/**
 * First letter of a reviewer name for the avatar fallback.
 *
 * @param name - Reviewer display name.
 * @returns Uppercase initial, or "?".
 */
function reviewerInitial(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) {
    return "?";
  }
  return trimmed[0]!.toUpperCase();
}

/**
 * Google profile photo when available; otherwise the name’s first letter.
 *
 * @param props - Reviewer name and optional Google photo URL.
 * @returns Avatar mark or image.
 */
function ReviewAvatar({
  name,
  photoUrl,
}: {
  name: string;
  photoUrl?: string;
}) {
  const [failed, setFailed] = useState(false);
  const showPhoto = Boolean(photoUrl) && !failed;

  if (showPhoto && photoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- Google CDN; plain img + referrerPolicy
      <img
        className={styles.avatar}
        src={photoUrl}
        alt=""
        width={38}
        height={38}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span className={styles.mark} aria-hidden="true">
      {reviewerInitial(name)}
    </span>
  );
}

/**
 * Props for {@link ReviewsSection}.
 */
export type ReviewsSectionProps = {
  /** Live Google listing summary. Counts stay off the copy when this is missing. */
  google?: GoogleReviewSummary | null;
};

/**
 * One Google review card.
 *
 * @param props - Review fields and the live listing count.
 * @returns Card figure.
 */
function ReviewCard({
  item,
  count,
  photoUrl,
}: {
  item: ReviewItem;
  count?: number;
  photoUrl?: string;
}) {
  return (
    <figure className={styles.card}>
      <div className={styles.who}>
        <ReviewAvatar name={item.name} photoUrl={photoUrl} />
        <div>
          <div className={styles.name}>{item.name}</div>
          <div className={styles.source}>
            {count ? `${count} Google reviews` : "Google review"}
          </div>
        </div>
      </div>
      <div className={styles.stars} aria-label="5 stars">
        ★★★★★
      </div>
      <blockquote className={styles.quote}>“{item.quote}”</blockquote>
      <a
        className={styles.more}
        href={REVIEWS_CONTENT.href}
        target="_blank"
        rel="noopener noreferrer"
      >
        Read on Google →
      </a>
    </figure>
  );
}

/** Phones and tablets drag the loop. Wider screens keep the automatic marquee. */
const SWIPE_QUERY = "(max-width: 1023px)";

/**
 * Wraps a loop progress into the 0–1 range.
 *
 * @param value - Unbounded progress.
 * @returns Progress inside one cycle.
 */
function wrapProgress(value: number): number {
  return ((value % 1) + 1) % 1;
}

/**
 * Light band of Google reviews. The row loops; hover or keyboard focus pauses it.
 * On phones and tablets a horizontal swipe moves the same loop by hand.
 *
 * @returns Reviews section for the home page.
 */
export function ReviewsSection({ google }: ReviewsSectionProps) {
  "use no memo";

  const rootRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!root || !viewport || !track) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const copy = root.querySelectorAll<HTMLElement>("[data-reviews='copy']");
    const accent = root.querySelector<HTMLElement>(`.${styles.accent}`);
    const cards = root.querySelectorAll<HTMLElement>(
      "ul:not([inert]) figure",
    );
    const links = root.querySelector<HTMLElement>("[data-reviews='links']");
    const shine = root.querySelector<HTMLElement>("[data-reviews='shine']");

    let observer: IntersectionObserver | null = null;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: "power3.out" },
      });

      if (copy.length > 0) {
        tl.from(
          copy,
          {
            opacity: 0,
            y: 28,
            filter: "blur(8px)",
            duration: 0.7,
            stagger: 0.1,
            immediateRender: false,
            clearProps: "filter",
          },
          0,
        );
      }

      if (accent) {
        tl.from(
          accent,
          {
            scale: 0.92,
            y: 8,
            duration: 0.55,
            ease: "back.out(2.2)",
            immediateRender: false,
          },
          0.12,
        );
      }

      if (shine) {
        tl.fromTo(
          shine,
          { xPercent: -130, opacity: 0.55 },
          { xPercent: 130, opacity: 0, duration: 1.05, ease: "power2.inOut" },
          0.18,
        );
      }

      if (cards.length > 0) {
        tl.from(
          cards,
          {
            opacity: 0,
            y: 36,
            duration: 0.7,
            stagger: 0.08,
            ease: "power2.out",
            immediateRender: false,
          },
          0.24,
        );
      }

      if (links) {
        tl.from(links, {
          opacity: 0,
          y: 16,
          duration: 0.5,
          immediateRender: false,
        }, 0.45);
      }

      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            tl.play();
            observer?.disconnect();
          }
        },
        { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
      );
      observer.observe(root);
    }, root);

    const tween = gsap.fromTo(
      track,
      { xPercent: 0 },
      { xPercent: -50, duration: 55, ease: "none", repeat: -1 },
    );

    const swipeQuery = window.matchMedia(SWIPE_QUERY);
    let pointerId = -1;
    let tracking = false;
    let dragging = false;
    let suppressClick = false;
    let startX = 0;
    let startY = 0;
    let startProgress = 0;
    let resumeTimer = 0;

    const pause = (): void => {
      tween.pause();
    };
    const play = (): void => {
      if (dragging) return;
      tween.play();
    };
    const onFocusOut = (event: FocusEvent): void => {
      const next = event.relatedTarget;
      if (!(next instanceof Node) || !viewport.contains(next)) {
        play();
      }
    };

    /** One full copy of the row, in pixels. Dragging this far advances one loop. */
    const loopDistance = (): number => Math.max(track.scrollWidth / 2, 1);

    const scheduleResume = (): void => {
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        if (!dragging) tween.play();
      }, 2400);
    };

    const onPointerDown = (event: PointerEvent): void => {
      if (!swipeQuery.matches || event.button !== 0) return;
      tracking = true;
      dragging = false;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      startProgress = tween.progress();
    };

    const onPointerMove = (event: PointerEvent): void => {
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
        tween.pause();
        window.clearTimeout(resumeTimer);
        try {
          viewport.setPointerCapture(event.pointerId);
        } catch {
          // Pointer capture is unavailable for this event.
        }
      }
      tween.progress(wrapProgress(startProgress - dx / loopDistance()));
    };

    const endPointer = (event: PointerEvent): void => {
      if (event.pointerId !== pointerId) return;
      const wasDragging = dragging;
      tracking = false;
      dragging = false;
      pointerId = -1;
      if (viewport.hasPointerCapture?.(event.pointerId)) {
        viewport.releasePointerCapture(event.pointerId);
      }
      if (wasDragging && swipeQuery.matches) scheduleResume();
    };

    const onPointerUp = (event: PointerEvent): void => {
      suppressClick = dragging;
      endPointer(event);
    };

    const onClick = (event: MouseEvent): void => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    };

    const onWheel = (event: WheelEvent): void => {
      if (!swipeQuery.matches) return;
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      tween.pause();
      window.clearTimeout(resumeTimer);
      tween.progress(
        wrapProgress(tween.progress() + event.deltaX / loopDistance()),
      );
      scheduleResume();
    };

    viewport.addEventListener("mouseenter", pause);
    viewport.addEventListener("mouseleave", play);
    viewport.addEventListener("focusin", pause);
    viewport.addEventListener("focusout", onFocusOut);
    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerup", onPointerUp);
    viewport.addEventListener("pointercancel", endPointer);
    viewport.addEventListener("click", onClick, true);
    viewport.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      window.clearTimeout(resumeTimer);
      viewport.removeEventListener("mouseenter", pause);
      viewport.removeEventListener("mouseleave", play);
      viewport.removeEventListener("focusin", pause);
      viewport.removeEventListener("focusout", onFocusOut);
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerup", onPointerUp);
      viewport.removeEventListener("pointercancel", endPointer);
      viewport.removeEventListener("click", onClick, true);
      viewport.removeEventListener("wheel", onWheel);
      tween.kill();
      observer?.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      className={styles.section}
      aria-labelledby="reviews-heading"
    >
      <span className={styles.shine} data-reviews="shine" aria-hidden="true" />
      <div className={`${layout.g} ${styles.copy}`}>
        <div className={layout.in}>
          <p className={styles.eyebrow} data-reviews="copy">
            {REVIEWS_CONTENT.eyebrow}
          </p>
          <h2 id="reviews-heading" className={styles.title} data-reviews="copy">
            {REVIEWS_CONTENT.titleBefore}{" "}
            <em className={styles.accent}>{REVIEWS_CONTENT.titleAccent}</em>
          </h2>
          <p className={styles.lead} data-reviews="copy">
            {google
              ? `${formatGoogleRating(google.rating)} ★ from ${google.count} Google reviews. ${REVIEWS_CONTENT.lead}`
              : REVIEWS_CONTENT.lead}
          </p>
        </div>
      </div>

      <div ref={viewportRef} className={styles.viewport}>
        <div ref={trackRef} className={styles.track}>
          <ul className={styles.group}>
            {REVIEWS_CONTENT.items.map((item) => (
              <li key={item.id}>
                <ReviewCard
                  item={item}
                  count={google?.count}
                  photoUrl={google?.avatars[reviewAuthorKey(item.name)]}
                />
              </li>
            ))}
          </ul>
          <ul className={styles.group} aria-hidden="true" inert>
            {REVIEWS_CONTENT.items.map((item) => (
              <li key={`loop-${item.id}`}>
                <ReviewCard
                  item={item}
                  count={google?.count}
                  photoUrl={google?.avatars[reviewAuthorKey(item.name)]}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={layout.g}>
        <div className={`${layout.in} ${styles.links}`} data-reviews="links">
          <a href={REVIEWS_CONTENT.href} target="_blank" rel="noopener noreferrer">
            {google
              ? `Read all ${google.count} reviews on Google`
              : REVIEWS_CONTENT.readAll}{" "}
            →
          </a>
          <a
            href={REVIEWS_CONTENT.writeHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            {REVIEWS_CONTENT.write} →
          </a>
        </div>
      </div>
    </section>
  );
}
