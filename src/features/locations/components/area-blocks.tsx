/**
 * @fileoverview Area page blocks with natural DSCA area cards and GSAP zig-zag choreography.
 * @module features/locations/components/area-blocks
 */

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CourseCompareTable, courseCompareRows } from "@/components/page/course-compare-table";
import { FaqList } from "@/components/page/faq-list";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { AcademyHighlight } from "@/features/locations/components/academy-highlight";
import { playOnEnter } from "@/features/courses/lib/courses-motion";
import { listCourseDetailSlugs } from "@/features/courses/services/courses.service";
import styles from "@/components/page/pages.module.css";
import blockStyles from "@/features/locations/components/area-blocks.module.css";
import {
  AREA_LIST,
  COURSES,
  PHOTO,
  linkifyParts,
  locationPath,
  type AreaBlock,
} from "../lib";

gsap.registerPlugin(ScrollTrigger);

const ZIGZAG_MEDIA = [
  {
    src: PHOTO.bar,
    alt: "Commercial espresso machines on the DSCA barista training bar in Farmgate",
  },
  {
    src: PHOTO.lounge,
    alt: "Inside Dhaka Specialty Coffee Academy lounge and classroom in Farmgate",
  },
  {
    src: PHOTO.hall,
    alt: "Barista training batch practicing espresso and milk steaming at DSCA",
  },
  {
    src: PHOTO.staff,
    alt: "DSCA student pouring latte art under instructor guidance",
  },
] as const;

type ProseGroup = {
  heading?: string;
  paragraphs: string[];
};

/** Emphasizes the last word with `<em className="it">`. */
function emphasizeLast(text: string) {
  const index = text.lastIndexOf(" ");
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)} <em className="it">{text.slice(index + 1)}</em>
    </>
  );
}

/** Renders inline links inside a plain paragraph string. */
function ParagraphParts({ text }: { text: string }) {
  const parts = linkifyParts(text);
  return (
    <>
      {parts.map((part, partIndex) =>
        part.href ? (
          <Link key={partIndex} href={part.href}>
            {part.text}
          </Link>
        ) : (
          <span key={partIndex}>{part.text}</span>
        ),
      )}
    </>
  );
}

/**
 * Props for {@link AreaBlocks}.
 */
export type AreaBlocksProps = {
  blocks: AreaBlock[];
  /** Hub mode renders prose `h2 + p` groups after the area grid as GSAP zig-zag sections. */
  hub?: boolean;
};

/**
 * Renders reference area blocks, searchable area cards, GSAP zig-zag editorial
 * sections on the hub, fee comparison table, and FAQ accordion.
 *
 * @param props - Block list from `AREAS` and optional hub layout flag.
 * @returns Structured area content blocks.
 */
export function AreaBlocks({ blocks, hub = false }: AreaBlocksProps) {
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const stops: Array<() => void> = [];
    const ctx = gsap.context(() => {
      const areaCards = [...root.querySelectorAll<HTMLElement>("[data-area-card]")];
      if (areaCards.length > 0) {
        const grid = root.querySelector<HTMLElement>(`.${blockStyles.areaGrid}`);
        if (grid) {
          stops.push(
            playOnEnter(grid, () => {
              const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
              tl.fromTo(
                areaCards,
                { opacity: 0, y: 24 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.55,
                  stagger: 0.045,
                  immediateRender: false,
                  clearProps: "opacity,transform",
                },
              );
              return tl;
            }),
          );
        }
      }

      const mm = gsap.matchMedia();

      root.querySelectorAll<HTMLElement>("[data-zigzag-row]").forEach((row) => {
        const media = row.querySelector<HTMLElement>(`.${blockStyles.zigzagMedia}`);
        const img = media?.querySelector("img");
        const title = row.querySelector<HTMLElement>(`.${blockStyles.zigzagTitle}`);
        const paragraphs = [...row.querySelectorAll<HTMLElement>(`.${blockStyles.zigzagCopy} p`)];
        const action = row.querySelector<HTMLElement>(`.${blockStyles.zigzagAction}`);
        const reverse = row.classList.contains(blockStyles.zigzagReverse);

        stops.push(
          playOnEnter(row, () => {
            const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
            if (media) {
              tl.fromTo(
                media,
                { clipPath: "inset(10% 5% round 32px)", opacity: 0.35 },
                {
                  clipPath: "inset(0% 0% round 32px)",
                  opacity: 1,
                  duration: 0.9,
                  ease: "power4.out",
                  immediateRender: false,
                  clearProps: "clipPath,opacity",
                },
                0,
              );
            }
            if (img) {
              tl.fromTo(
                img,
                { scale: 1.1 },
                {
                  scale: 1,
                  duration: 1.1,
                  ease: "power2.out",
                  immediateRender: false,
                  clearProps: "transform",
                },
                0,
              );
            }
            if (title) {
              tl.fromTo(
                title,
                { opacity: 0, y: 26, filter: "blur(6px)" },
                {
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                  duration: 0.7,
                  immediateRender: false,
                  clearProps: "opacity,transform,filter",
                },
                0.08,
              );
            }
            if (paragraphs.length > 0) {
              tl.fromTo(
                paragraphs,
                { opacity: 0, y: 18 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.55,
                  stagger: 0.08,
                  immediateRender: false,
                  clearProps: "opacity,transform",
                },
                0.18,
              );
            }
            if (action) {
              tl.fromTo(
                action,
                { opacity: 0, y: 14 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.45,
                  immediateRender: false,
                  clearProps: "opacity,transform",
                },
                0.28,
              );
            }
            return tl;
          }),
        );

        if (media) {
          mm.add("(min-width: 900px)", () => {
            gsap.fromTo(
              media,
              { y: reverse ? 22 : -18 },
              {
                y: reverse ? -22 : 18,
                ease: "none",
                scrollTrigger: {
                  trigger: row,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          });
        }
      });

      stops.push(() => mm.revert());
    }, root);

    return () => {
      stops.forEach((stop) => stop());
      ctx.revert();
    };
  }, []);

  const filteredBlocks = hub
    ? (() => {
        const out: AreaBlock[] = [];
        let skipUntilNextHeading = false;
        for (const block of blocks) {
          if (block[0] === "h2" && String(block[1]).trim() === "Which Dhaka areas does DSCA serve?") {
            skipUntilNextHeading = true;
            continue;
          }
          if (skipUntilNextHeading) {
            if (block[0] === "p") {
              continue;
            }
            skipUntilNextHeading = false;
          }
          out.push(block);
        }
        return out;
      })()
    : blocks;

  const chunks: ReactNode[] = [];
  let proseQueue: AreaBlock[] = [];
  let seenAreas = false;
  let zigzagIndex = 0;

  const flushProse = (keyPrefix: string) => {
    if (proseQueue.length === 0) return;

    if (!hub || !seenAreas) {
      if (hub && !seenAreas) {
        const heading = proseQueue.find((item) => item[0] === "h2");
        const intro = proseQueue.find((item) => item[0] === "p");
        chunks.push(
          <div key={keyPrefix} className={blockStyles.areasHeader}>
            <div className={blockStyles.introBlock}>
              {heading ? (
                <h2 className={styles.display} style={{ marginTop: 0 }}>
                  {emphasizeLast(String(heading[1]))}
                </h2>
              ) : null}
              {intro ? (
                <p className={styles.sub} style={{ marginTop: 14 }}>
                  <ParagraphParts text={String(intro[1])} />
                </p>
              ) : null}
            </div>
            <Field
              className={blockStyles.hubSearch}
              label="Search your area"
              htmlFor="area-search"
            >
              <Input
                id="area-search"
                type="search"
                placeholder="e.g. Dhanmondi"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </Field>
          </div>,
        );
      } else {
        chunks.push(
          <div key={keyPrefix} className={styles.prose}>
            {proseQueue.map((item, idx) =>
              item[0] === "h2" ? (
                <h2 key={idx}>{String(item[1])}</h2>
              ) : (
                <p key={idx}>
                  <ParagraphParts text={String(item[1])} />
                </p>
              ),
            )}
          </div>,
        );
      }
      proseQueue = [];
      return;
    }

    const groups: ProseGroup[] = [];
    for (const item of proseQueue) {
      if (item[0] === "h2") {
        groups.push({ heading: String(item[1]), paragraphs: [] });
      } else if (item[0] === "p") {
        if (groups.length === 0) {
          groups.push({ paragraphs: [] });
        }
        groups[groups.length - 1].paragraphs.push(String(item[1]));
      }
    }

    chunks.push(
      <div key={keyPrefix} className={blockStyles.zigzagList}>
        {groups.map((group) => {
          const idx = zigzagIndex;
          zigzagIndex += 1;
          const media = ZIGZAG_MEDIA[idx % ZIGZAG_MEDIA.length];
          const isReverse = idx % 2 === 1;
          const isChoosing = group.heading?.toLowerCase().includes("choosing a course");

          return (
            <article
              key={group.heading ?? idx}
              data-zigzag-row
              className={`${blockStyles.zigzagRow} ${isReverse ? blockStyles.zigzagReverse : ""}`}
            >
              <div className={blockStyles.zigzagMedia}>
                <Image
                  src={media.src}
                  alt={media.alt}
                  fill
                  sizes="(max-width: 900px) 100vw, 48vw"
                  className={blockStyles.zigzagImg}
                />
              </div>
              <div className={blockStyles.zigzagBody}>
                {group.heading ? (
                  <h2 className={blockStyles.zigzagTitle}>
                    {emphasizeLast(group.heading)}
                  </h2>
                ) : null}
                <div className={blockStyles.zigzagCopy}>
                  {group.paragraphs.map((text, pIdx) => (
                    <p key={pIdx}>
                      <ParagraphParts text={text} />
                    </p>
                  ))}
                </div>
                {isChoosing ? (
                  <div className={blockStyles.zigzagAction}>
                    <Button href="/courses" variant="line">
                      Compare all courses
                    </Button>
                  </div>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>,
    );

    proseQueue = [];
  };

  filteredBlocks.forEach((block, index) => {
    const [kind] = block;
    if (kind === "close") return;
    if (kind === "h2" || kind === "p") {
      proseQueue.push(block);
      return;
    }

    flushProse(`prose-${index}`);

    if (kind === "tbl") {
      const rows = block[1] as [string, string][];
      chunks.push(
        <div key={index} className={styles.attr}>
          {rows.map(([label, value]) => (
            <div key={label}>
              <span>{label}</span>
              <b>{value}</b>
            </div>
          ))}
        </div>,
      );
    } else if (kind === "fees") {
      chunks.push(
        <div key={index} className={blockStyles.feesBlock}>
          <h2 className={styles.h2s} style={{ marginTop: 0 }}>
            Barista courses and <em className="it">fees</em> at DSCA
          </h2>
          <CourseCompareTable
            rows={courseCompareRows(COURSES, listCourseDetailSlugs())}
            surface
          />
        </div>,
      );
    } else if (kind === "faq") {
      const faqTitle = String(block[1]);
      const faqItems = block[2] as [string, string][];
      chunks.push(
        hub ? (
          <div key={index} className={blockStyles.faqSplit}>
            <div className={blockStyles.faqHead}>
              <p className={styles.eyebrow}>Questions</p>
              <h2 className={styles.display}>{emphasizeLast(faqTitle)}</h2>
            </div>
            <FaqList items={faqItems} />
          </div>
        ) : (
          <div key={index}>
            <h2 className={styles.h2s}>{faqTitle}</h2>
            <FaqList items={faqItems} />
          </div>
        ),
      );
    } else if (kind === "areas") {
      seenAreas = true;
      const q = query.toLowerCase();
      chunks.push(
        <div key={index} className={blockStyles.areasBlock}>
          {!hub ? (
            <Field
              className={styles.search}
              label="Search your area"
              htmlFor="area-search"
            >
              <Input
                id="area-search"
                type="search"
                placeholder="e.g. Dhanmondi"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </Field>
          ) : null}
          <div className={blockStyles.areaGrid}>
            {AREA_LIST.filter((area) =>
              `${area[1]} ${area[2]}`.toLowerCase().includes(q),
            ).map((area) => (
              <Link
                key={area[0]}
                href={locationPath(area[0])}
                className={blockStyles.areaCard}
                data-area-card
              >
                <span className={blockStyles.areaKicker}>{area[3]}</span>
                <strong className={blockStyles.areaTitle}>{area[2]}</strong>
                <span className={blockStyles.areaFoot}>
                  <span>{area[4]}</span>
                  <span className={blockStyles.areaArrow} aria-hidden="true">
                    →
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>,
      );
      if (hub) {
        chunks.push(<AcademyHighlight key="academy-highlight" />);
      }
    }
  });

  flushProse("prose-end");

  return (
    <div ref={rootRef} className={blockStyles.stack}>
      {chunks}
    </div>
  );
}
