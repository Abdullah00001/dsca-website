/**
 * @fileoverview Home academy gallery — reference section after reviews, plus filters.
 * @module features/home/components/gallery-section
 */

"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { FilterPills } from "@/components/page/filter-pills";
import { Button } from "@/components/ui/button";
import {
  GALLERY_CONTENT,
  type GalleryFilterId,
  type GalleryItem,
} from "@/features/home/lib/gallery-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/home/components/gallery-section.module.css";

/**
 * One academy photo. The shimmer stays up until the file has loaded,
 * including after a filter swap remounts the card.
 *
 * @param props - Photo to render.
 * @returns Gallery card with a skeleton while the image loads.
 */
function GalleryCard({
  item,
  onOpen,
}: {
  item: GalleryItem;
  onOpen: (item: GalleryItem) => void;
}) {
  "use no memo";

  const photoRef = useRef<HTMLDivElement>(null);

  /**
   * Drops the shimmer once the file is ready.
   * DOM-only so a load event cannot re-render the page mid-animation.
   */
  const markReady = (): void => {
    const photo = photoRef.current;
    if (!photo || photo.dataset.ready === "true") {
      return;
    }
    photo.dataset.ready = "true";
    photo.removeAttribute("aria-busy");
    photo.querySelector("img")?.classList.add(styles.imgReady);
  };

  useEffect(() => {
    const img = photoRef.current?.querySelector("img");
    if (img?.complete && img.naturalWidth > 0) {
      markReady();
    }
  }, [item.image]);

  return (
    <li className={styles.card} data-gal="card">
      <button
        type="button"
        onClick={() => onOpen(item)}
        className={styles.cardButton}
        aria-label={`View photo: ${item.alt}`}
      >
        <div
          ref={photoRef}
          className={styles.photo}
          data-ready="false"
          aria-busy="true"
        >
          <Image
            src={item.image}
            alt={item.alt}
            fill
            sizes="33vw"
            className={styles.img}
            onLoad={markReady}
            onError={markReady}
          />
          <span className={styles.skeleton} aria-hidden="true" />
        </div>
      </button>
    </li>
  );
}

export type GallerySectionProps = {
  filters?: readonly { id: string; label: string }[];
  items?: readonly GalleryItem[];
};

/**
 * Reference “Our Academy” photo grid.
 * Filters use the shared gold pills. GSAP reveals the section and swaps the grid.
 *
 * @returns Academy gallery for the home page.
 */
export function GallerySection({
  filters = GALLERY_CONTENT.filters,
  items: allItems = GALLERY_CONTENT.items,
}: GallerySectionProps) {
  "use no memo";

  const rootRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const skipEnter = useRef(true);
  const [filter, setFilter] = useState<GalleryFilterId>("all");
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const items = allItems.filter(
    (item) => filter === "all" || item.filter === filter,
  );

  useEffect(() => {
    if (!selectedItem) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedItem(null);
      } else if (event.key === "ArrowRight") {
        const idx = items.findIndex((entry) => entry.id === selectedItem.id);
        if (idx >= 0) {
          setSelectedItem(items[(idx + 1) % items.length]);
        }
      } else if (event.key === "ArrowLeft") {
        const idx = items.findIndex((entry) => entry.id === selectedItem.id);
        if (idx >= 0) {
          setSelectedItem(items[(idx - 1 + items.length) % items.length]);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedItem, items]);

  const stepLightbox = (delta: number): void => {
    if (!selectedItem || items.length === 0) return;
    const idx = items.findIndex((entry) => entry.id === selectedItem.id);
    if (idx < 0) return;
    setSelectedItem(items[(idx + delta + items.length) % items.length]);
  };

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid || skipEnter.current) {
      skipEnter.current = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const cards = grid.querySelectorAll<HTMLElement>("li");
    if (cards.length === 0) {
      return;
    }
    gsap.fromTo(
      cards,
      { opacity: 0, y: 22, scale: 0.97 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.5,
        stagger: 0.06,
        ease: "power3.out",
        immediateRender: false,
        clearProps: "opacity,transform",
      },
    );
  }, [filter]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const copy = root.querySelectorAll<HTMLElement>("[data-gal='copy']");
    const accent = root.querySelector<HTMLElement>(`.${styles.accent}`);
    const tabs = root.querySelectorAll<HTMLElement>(
      "[aria-label='Filter gallery'] button",
    );
    const cards = root.querySelectorAll<HTMLElement>("[data-gal='card']");
    const cta = root.querySelector<HTMLElement>("[data-gal='cta']");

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

      if (tabs.length > 0) {
        tl.from(
          tabs,
          {
            opacity: 0,
            y: 14,
            duration: 0.45,
            stagger: 0.06,
            immediateRender: false,
          },
          0.2,
        );
      }

      if (cards.length > 0) {
        tl.from(
          cards,
          {
            opacity: 0,
            y: 32,
            scale: 0.97,
            duration: 0.65,
            stagger: 0.07,
            ease: "power2.out",
            immediateRender: false,
            clearProps: "opacity,transform",
          },
          0.28,
        );
      }

      if (cta) {
        tl.from(
          cta,
          { opacity: 0, y: 16, duration: 0.45, immediateRender: false },
          0.45,
        );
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

    return () => {
      observer?.disconnect();
      ctx.revert();
    };
  }, []);

  /**
   * Swaps the gallery when a shared pill is chosen.
   *
   * @param id - Filter id from the pill row.
   */
  const choose = (id: string): void => {
    if (!filters.some((option) => option.id === id)) return;
    setFilter(id);
  };

  return (
    <section
      ref={rootRef}
      className={styles.section}
      aria-labelledby="gallery-heading"
    >
      <div className={layout.g}>
        <div className={layout.in}>
          <p className={styles.eyebrow} data-gal="copy">
            {GALLERY_CONTENT.eyebrow}
          </p>
          <h2 id="gallery-heading" className={styles.title} data-gal="copy">
            {GALLERY_CONTENT.titleBefore}{" "}
            <em className={styles.accent}>{GALLERY_CONTENT.titleAccent}</em>
          </h2>
          <p className={styles.lead} data-gal="copy">
            {GALLERY_CONTENT.lead}
          </p>

          {filters.length > 1 ? (
            <FilterPills
              label="Filter gallery"
              options={filters}
              value={filter}
              onChange={choose}
              className={styles.filters}
            />
          ) : null}

          {allItems.length === 0 ? (
            <p className={styles.lead} data-gal="copy">
              Gallery photos will appear here soon.
            </p>
          ) : (
            <ul ref={gridRef} className={styles.grid}>
              {items.map((item) => (
                <GalleryCard
                  key={`${filter}-${item.id}`}
                  item={item}
                  onOpen={setSelectedItem}
                />
              ))}
            </ul>
          )}
          <div className={styles.cta} data-gal="cta">
            <Button href={GALLERY_CONTENT.cta.href}>
              {GALLERY_CONTENT.cta.label}
            </Button>
          </div>
        </div>
      </div>

      {selectedItem ? (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.alt}
          onClick={() => setSelectedItem(null)}
        >
          <div
            className={styles.lightboxDialog}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.lightboxFrame}>
              <img
                src={selectedItem.image}
                alt={selectedItem.alt}
                className={styles.lightboxImg}
                decoding="async"
              />
            </div>
            <div className={styles.lightboxFoot}>
              <div className={styles.lightboxControls}>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={() => stepLightbox(-1)}
                  aria-label="Previous photo"
                >
                  ←
                </button>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={() => stepLightbox(1)}
                  aria-label="Next photo"
                >
                  →
                </button>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={() => setSelectedItem(null)}
                  aria-label="Close photo preview"
                >
                  ×
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
