/**
 * @fileoverview Gallery view (/gallery) with 1:1 square cards, category filters, lightbox, and GSAP.
 * @module features/gallery/components/gallery-view
 */

"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PageHero } from "@/components/page/page-hero";
import { PagesShell } from "@/components/page/pages-shell";
import styles from "@/components/page/pages.module.css";
import { Button } from "@/components/ui/button";
import { PageCta } from "@/components/ui/page-cta";
import { playOnEnter } from "@/features/courses/lib/courses-motion";
import { MAP_CONTENT } from "@/features/home/lib/map-content";
import { PHOTO } from "@/libs/catalog";
import layout from "@/styles/layout.module.css";
import type {
  PublicGalleryChapter,
  PublicGalleryShot,
} from "@/features/gallery/lib/gallery-public-types";
import {
  GALLERY_HERO,
  GALLERY_PAGE_CTA,
  GALLERY_PRACTICE,
  GALLERY_TRUST_STRIP,
  GALLERY_VISIT,
} from "../lib";
import galleryStyles from "../styles/gallery-view.module.css";

gsap.registerPlugin(ScrollTrigger);

export type GalleryViewProps = {
  filters?: readonly string[];
  chapters?: readonly PublicGalleryChapter[];
  shots?: readonly PublicGalleryShot[];
};

/**
 * 1:1 square academy photo card with visible caption and lightbox trigger.
 */
function ShotCard({
  shot,
  onOpen,
}: {
  shot: PublicGalleryShot;
  onOpen: (shot: PublicGalleryShot) => void;
}) {
  return (
    <figure className={galleryStyles.shotFigure} data-gal-card>
      <button
        type="button"
        onClick={() => onOpen(shot)}
        className={galleryStyles.shotButton}
        aria-label={`View photo: ${shot.caption}`}
      >
        <Image
          src={shot.src}
          alt={shot.alt}
          fill
          sizes="(max-width: 600px) 50vw, (max-width: 1020px) 50vw, 25vw"
          className={galleryStyles.shotImg}
        />
        <span className={galleryStyles.shotBadge}>{shot.category}</span>
      </button>
      {shot.caption ? (
        <figcaption className={galleryStyles.shotCaption}>
          {shot.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/**
 * Trust strip below the gallery hero; animates once on mount regardless of gallery filters.
 */
function GalleryTrustStrip() {
  const stripRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const stops: Array<() => void> = [];
    const ctx = gsap.context(() => {
      const trustCells = [...strip.querySelectorAll<HTMLElement>("[data-gal-trust]")];
      if (trustCells.length === 0) return;
      stops.push(
        playOnEnter(trustCells[0], () => {
          const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
          tl.fromTo(
            trustCells,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              stagger: 0.06,
              immediateRender: false,
              clearProps: "opacity,transform",
            },
          );
          return tl;
        }),
      );
    }, strip);

    return () => {
      stops.forEach((stop) => stop());
      ctx.revert();
    };
  }, []);

  return (
    <section ref={stripRef} className={`${layout.g} ${galleryStyles.trustSec}`}>
      <div className={layout.in}>
        <dl className={galleryStyles.trustLedger}>
          {GALLERY_TRUST_STRIP.map((item) => (
            <div key={item.label} className={galleryStyles.trustCell} data-gal-trust>
              <dt className={galleryStyles.trustLabel}>{item.label}</dt>
              <dd className={galleryStyles.trustValue}>{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/**
 * Interactive filter bar, 1:1 photo grid, and lightbox scoped so filter state
 * changes do not re-render or re-animate sibling sections on the gallery page.
 */
function GalleryCatalog({
  filters,
  chapters,
  shots,
}: {
  filters: readonly string[];
  chapters: readonly PublicGalleryChapter[];
  shots: readonly PublicGalleryShot[];
}) {
  const catalogRef = useRef<HTMLElement>(null);
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [selectedShot, setSelectedShot] = useState<PublicGalleryShot | null>(
    null,
  );

  const visibleShots =
    activeFilter === "All"
      ? shots
      : shots.filter((shot) => shot.category === activeFilter);

  useEffect(() => {
    const catalog = catalogRef.current;
    if (!catalog || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const stops: Array<() => void> = [];
    const ctx = gsap.context(() => {
      catalog.querySelectorAll<HTMLElement>("[data-gal-section]").forEach((section) => {
        const cards = [...section.querySelectorAll<HTMLElement>("[data-gal-card]")];
        if (cards.length === 0) return;
        stops.push(
          playOnEnter(section, () => {
            const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
            tl.fromTo(
              cards,
              { opacity: 0, y: 22, scale: 0.97 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.55,
                stagger: 0.06,
                immediateRender: false,
                clearProps: "opacity,transform",
              },
            );
            return tl;
          }),
        );
      });
    }, catalog);

    return () => {
      stops.forEach((stop) => stop());
      ctx.revert();
    };
  }, [activeFilter]);

  useEffect(() => {
    if (!selectedShot) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedShot(null);
      } else if (event.key === "ArrowRight") {
        const idx = visibleShots.findIndex((item) => item.id === selectedShot.id);
        if (idx >= 0) {
          setSelectedShot(visibleShots[(idx + 1) % visibleShots.length]);
        }
      } else if (event.key === "ArrowLeft") {
        const idx = visibleShots.findIndex((item) => item.id === selectedShot.id);
        if (idx >= 0) {
          setSelectedShot(
            visibleShots[(idx - 1 + visibleShots.length) % visibleShots.length],
          );
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedShot, visibleShots]);

  const stepLightbox = (delta: number) => {
    if (!selectedShot || visibleShots.length === 0) return;
    const idx = visibleShots.findIndex((item) => item.id === selectedShot.id);
    if (idx < 0) return;
    setSelectedShot(
      visibleShots[(idx + delta + visibleShots.length) % visibleShots.length],
    );
  };

  return (
    <>
      <section ref={catalogRef} className={`${styles.section} ${layout.g}`}>
        <div className={`${layout.in} ${galleryStyles.galleryMain}`}>
          <div
            className={galleryStyles.filterRow}
            role="group"
            aria-label="Filter gallery by category"
          >
            {filters.map((category) => {
              const active = activeFilter === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveFilter(category)}
                  className={`${galleryStyles.filterBtn} ${
                    active ? galleryStyles.filterActive : ""
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {shots.length === 0 ? (
            <p className={galleryStyles.chapterIntro}>
              Photos will appear here once the academy gallery is updated.
            </p>
          ) : activeFilter === "All" ? (
            <div className={galleryStyles.chaptersWrap}>
              {chapters.map((chapter) => {
                const sectionShots = shots.filter(
                  (shot) => shot.categorySlug === chapter.slug,
                );
                if (sectionShots.length === 0) return null;
                const accentWord =
                  chapter.label.trim().split(/\s+/).slice(-1)[0] || chapter.label;
                const lead = chapter.label
                  .trim()
                  .slice(0, Math.max(0, chapter.label.trim().length - accentWord.length))
                  .trimEnd();
                return (
                  <section
                    key={chapter.slug}
                    className={galleryStyles.chapter}
                    data-gal-section
                  >
                    <div className={galleryStyles.chapterHead}>
                      <h2 className={styles.display} style={{ margin: 0 }}>
                        {lead ? (
                          <>
                            {lead} <em className="it">{accentWord}</em>
                          </>
                        ) : (
                          <em className="it">{accentWord}</em>
                        )}
                      </h2>
                      {chapter.description ? (
                        <p className={galleryStyles.chapterIntro}>
                          {chapter.description}
                        </p>
                      ) : null}
                    </div>
                    <div className={galleryStyles.squareGrid}>
                      {sectionShots.map((shot) => (
                        <ShotCard
                          key={shot.id}
                          shot={shot}
                          onOpen={setSelectedShot}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className={galleryStyles.chapter} data-gal-section>
              <div className={galleryStyles.squareGrid}>
                {visibleShots.map((shot) => (
                  <ShotCard key={shot.id} shot={shot} onOpen={setSelectedShot} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {selectedShot ? (
        <div
          className={galleryStyles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label={selectedShot.alt}
          onClick={() => setSelectedShot(null)}
        >
          <div
            className={galleryStyles.lightboxDialog}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={galleryStyles.lightboxFrame}>
              <img
                src={selectedShot.src}
                alt={selectedShot.alt}
                className={galleryStyles.lightboxImg}
                decoding="async"
              />
            </div>
            <div className={galleryStyles.lightboxFoot}>
              <div className={galleryStyles.lightboxControls}>
                <button
                  type="button"
                  className={galleryStyles.iconBtn}
                  onClick={() => stepLightbox(-1)}
                  aria-label="Previous photo"
                >
                  ←
                </button>
                <button
                  type="button"
                  className={galleryStyles.iconBtn}
                  onClick={() => stepLightbox(1)}
                  aria-label="Next photo"
                >
                  →
                </button>
                <button
                  type="button"
                  className={galleryStyles.iconBtn}
                  onClick={() => setSelectedShot(null)}
                  aria-label="Close photo preview"
                >
                  ×
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

/**
 * Full gallery experience matching Sections 1-7 with 1:1 square imagery.
 */
export function GalleryView({
  filters = ["All"],
  chapters = [],
  shots = [],
}: GalleryViewProps) {
  return (
    <PagesShell>
      <div>
        <PageHero
          photo={PHOTO.hall}
          crumbs={[...GALLERY_HERO.crumbs]}
          title={
            <>
              {GALLERY_HERO.titleLead} <em className="it">{GALLERY_HERO.titleAccent}</em>
            </>
          }
          sub={GALLERY_HERO.subhead}
          extra={
            <div className={styles.actions}>
              <Button href={GALLERY_HERO.primaryCta.href}>
                {GALLERY_HERO.primaryCta.label}
              </Button>
              <Button href={GALLERY_HERO.secondaryCta.href} variant="ghost">
                {GALLERY_HERO.secondaryCta.label}
              </Button>
            </div>
          }
        />

        {/* Section 2: Trust strip */}
        <GalleryTrustStrip />

        {/* Sections 3 & 4: Filter bar + 1:1 photo grid */}
        <GalleryCatalog
          filters={filters}
          chapters={chapters}
          shots={shots}
        />

        {/* Section 5: From photo to practice */}
        <section
          className={`${styles.section} ${styles.band} ${galleryStyles.practiceBand} ${layout.g}`}
        >
          <div className={`${layout.in} ${galleryStyles.practiceSplit}`}>
            <div className={galleryStyles.practiceIntro}>
              <p className={styles.eyebrow}>{GALLERY_PRACTICE.eyebrow}</p>
              <h2 className={styles.display} style={{ margin: 0 }}>
                {GALLERY_PRACTICE.titleLead}{" "}
                <em className="it">{GALLERY_PRACTICE.titleAccent}</em>
              </h2>
              <p className={styles.sub} style={{ margin: 0 }}>
                Pick the course that fits where you are today. Each one ends with a{" "}
                <Link href="/certificate" className={galleryStyles.practiceVerifyLink}>
                  DSCA certificate you can verify online
                </Link>
                .
              </p>
              <div className={galleryStyles.inlineLinks}>
                <Link href={GALLERY_PRACTICE.ctaHref}>{GALLERY_PRACTICE.ctaLabel} →</Link>
                <Link href="/trainers">Meet our trainers →</Link>
                <Link href="/location">Barista course areas →</Link>
              </div>
            </div>

            <ul className={galleryStyles.courseList}>
              {GALLERY_PRACTICE.courses.map((course) => (
                <li key={course.name} className={galleryStyles.courseRow}>
                  <Link href={course.href}>
                    <span className={galleryStyles.courseName}>{course.name}</span>
                    <span className={galleryStyles.courseDuration}>{course.duration}</span>
                    <span className={galleryStyles.courseArrow} aria-hidden="true">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Section 6: Visit the lab + live Farmgate map */}
        <section className={`${styles.section} ${layout.g}`}>
          <div className={`${layout.in} ${galleryStyles.visitGrid}`}>
            <div className={galleryStyles.visitCard}>
              <div>
                <p className={styles.eyebrow} style={{ color: "#ffe08a" }}>
                  {GALLERY_VISIT.eyebrow}
                </p>
                <h2 className={galleryStyles.visitTitle} style={{ marginTop: 10 }}>
                  {GALLERY_VISIT.titleLead}{" "}
                  <em>{GALLERY_VISIT.titleAccent}</em>
                </h2>
                <p className={galleryStyles.visitBody}>{GALLERY_VISIT.body}</p>
              </div>

              <dl className={galleryStyles.visitFacts}>
                <div>
                  <dt>Address</dt>
                  <dd>
                    <address style={{ fontStyle: "normal", margin: 0 }}>
                      {GALLERY_VISIT.address}
                    </address>
                  </dd>
                </div>
                <div>
                  <dt>Open hours</dt>
                  <dd>Saturday to Friday, 9:00 am to 9:00 pm</dd>
                </div>
                <div>
                  <dt>Hotline</dt>
                  <dd>
                    <a href={GALLERY_VISIT.hotlineHref}>{GALLERY_VISIT.hotlineLabel}</a>
                  </dd>
                </div>
              </dl>

              <div className={styles.actions} style={{ margin: 0 }}>
                <Button href={GALLERY_VISIT.ctaHref}>
                  {GALLERY_VISIT.ctaLabel}
                </Button>
                <Button href={MAP_CONTENT.directionsHref} variant="ghost">
                  {MAP_CONTENT.directionsLabel}
                </Button>
              </div>
            </div>

            <div className={galleryStyles.visitMapFrame}>
              <iframe
                src={MAP_CONTENT.embedSrc}
                title={MAP_CONTENT.embedTitle}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className={galleryStyles.visitMap}
              />
            </div>
          </div>
        </section>

        {/* Section 7: Signature PageCta */}
        <PageCta content={GALLERY_PAGE_CTA} />
      </div>
    </PagesShell>
  );
}
