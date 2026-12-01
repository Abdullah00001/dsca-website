/**
 * @fileoverview Organic editorial area detail page (/locations/[slug]) with GSAP choreography.
 * @module features/locations/components/area-detail-view
 */

"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CourseCompareTable, courseCompareRows } from "@/components/page/course-compare-table";
import { FaqList } from "@/components/page/faq-list";
import { PageHero } from "@/components/page/page-hero";
import { PagesShell } from "@/components/page/pages-shell";
import styles from "@/components/page/pages.module.css";
import { Button } from "@/components/ui/button";
import { PageCta } from "@/components/ui/page-cta";
import { playOnEnter } from "@/features/courses/lib/courses-motion";
import { listCourseDetailSlugs } from "@/features/courses/services/courses.service";
import { PAGE_CTA_DIRECTIONS } from "@/libs/page-cta";
import layout from "@/styles/layout.module.css";
import {
  ADDRESS,
  AREA_LIST,
  COURSES,
  HOURS,
  PHOTO,
  TEL,
  coursePath,
  decodeEntities,
  linkifyParts,
  locationPath,
  type AreaBlock,
  type AreaPage,
} from "../lib";
import detailStyles from "./area-detail-view.module.css";

gsap.registerPlugin(ScrollTrigger);

const GMAP =
  "https://www.google.com/maps/search/?api=1&query=Dhaka+Specialty+Coffee+Academy+Farmgate";

const AREA_MEDIA = [
  {
    lead: {
      src: PHOTO.bar,
      alt: "Commercial espresso bar at Dhaka Specialty Coffee Academy in Farmgate",
      caption: "House 34/A, Indira Road · Farmgate Campus",
    },
    secondary: {
      src: PHOTO.hall,
      alt: "Small-batch espresso and latte art training session at DSCA",
      caption: "Hands-on training on commercial machines",
    },
  },
  {
    lead: {
      src: PHOTO.lounge,
      alt: "DSCA training lounge and espresso workspace on Indira Road",
      caption: "Indira Road Campus · Kazi & Chitra Square, Lift 5",
    },
    secondary: {
      src: PHOTO.staff,
      alt: "Barista student practicing steamed milk pour at DSCA",
      caption: "Daily espresso, milk texturing and latte art practice",
    },
  },
] as const;

type ProseChapter = {
  heading?: string;
  paragraphs: string[];
};

function emphasizeAreaTitle(h1: string, name: string) {
  const index = h1.indexOf(name);
  if (index < 0) return h1;
  return (
    <>
      {h1.slice(0, index)}
      <em className="it">{name}</em>
      {h1.slice(index + name.length)}
    </>
  );
}

function emphasizeLast(text: string) {
  const clean = decodeEntities(text);
  const index = clean.lastIndexOf(" ");
  if (index < 0) return clean;
  return (
    <>
      {clean.slice(0, index)} <em>{clean.slice(index + 1)}</em>
    </>
  );
}

function ParagraphParts({ text }: { text: string }) {
  const parts = linkifyParts(text);
  return (
    <>
      {parts.map((part, idx) =>
        part.href ? (
          <Link key={idx} href={part.href}>
            {part.text}
          </Link>
        ) : (
          <span key={idx}>{part.text}</span>
        ),
      )}
    </>
  );
}

/**
 * Splits `blocks` after the intro into structured editorial chapters and typed bands.
 */
function parseAreaBlocks(blocks: AreaBlock[]) {
  const preRouteChapters: ProseChapter[] = [];
  let routeHeading = "";
  let routeRows: [string, string][] = [];
  const storyChapters: ProseChapter[] = [];
  let faqHeading = "";
  let faqItems: [string, string][] = [];
  let closeHeading = "";
  let closeBody = "";

  let pendingHeading: string | undefined;
  let pendingParagraphs: string[] = [];
  let seenRoute = false;

  const flushProse = () => {
    if (!pendingHeading && pendingParagraphs.length === 0) return;
    const chapter: ProseChapter = {
      heading: pendingHeading,
      paragraphs: pendingParagraphs,
    };
    if (!seenRoute && preRouteChapters.length === 0) {
      preRouteChapters.push(chapter);
    } else {
      storyChapters.push(chapter);
    }
    pendingHeading = undefined;
    pendingParagraphs = [];
  };

  for (const block of blocks) {
    const [kind] = block;
    if (kind === "h2") {
      flushProse();
      pendingHeading = decodeEntities(String(block[1]));
    } else if (kind === "p") {
      pendingParagraphs.push(decodeEntities(String(block[1])));
    } else if (kind === "tbl") {
      routeHeading = pendingHeading ?? "Getting to DSCA";
      pendingHeading = undefined;
      pendingParagraphs = [];
      seenRoute = true;
      routeRows = (block[1] as [string, string][]).map(([k, v]) => [
        decodeEntities(k),
        decodeEntities(v),
      ]);
    } else if (kind === "fees") {
      flushProse();
    } else if (kind === "faq") {
      flushProse();
      faqHeading = decodeEntities(String(block[1]));
      faqItems = (block[2] as [string, string][]).map(([q, a]) => [
        decodeEntities(q),
        decodeEntities(a),
      ]);
    } else if (kind === "close") {
      flushProse();
      closeHeading = decodeEntities(String(block[1] ?? ""));
      closeBody = decodeEntities(String(block[2] ?? ""));
    }
  }

  flushProse();

  return {
    leadChapter: preRouteChapters[0] ?? null,
    routeHeading,
    routeRows,
    storyChapters,
    faqHeading,
    faqItems,
    closeHeading,
    closeBody,
  };
}

/**
 * Props for {@link AreaDetailView}.
 */
export type AreaDetailViewProps = {
  page: AreaPage;
  name: string;
  slug: string;
};

/**
 * Organic neighbourhood landing view with hairline route ledger, campus photography,
 * GSAP ScrollTrigger reveals, course fees table, FAQ accordion, and local closer.
 */
export function AreaDetailView({ page, name, slug }: AreaDetailViewProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  const areaIndex = Math.max(
    0,
    AREA_LIST.findIndex((item) => item[0] === slug),
  );
  const areaCard = AREA_LIST[areaIndex];
  const media = AREA_MEDIA[areaIndex % AREA_MEDIA.length];
  const heroSub = decodeEntities(String(page.blocks[0]?.[1] ?? ""));

  const {
    leadChapter,
    routeHeading,
    routeRows,
    storyChapters,
    faqHeading,
    faqItems,
    closeHeading,
    closeBody,
  } = parseAreaBlocks(page.blocks.slice(1));

  const hoursRow = routeRows.find(([k]) => /hours/i.test(k))?.[1] ?? HOURS;
  const hasSmallFiveSix = page.blocks.some(
    (block) => block[0] === "p" && /batches of 5 to 6/i.test(String(block[1] ?? "")),
  );
  const batchFact = hasSmallFiveSix ? "5 to 6 students" : "Up to 12 students";
  const hoursLedgerValue = /friday 3:00 pm/i.test(hoursRow)
    ? "Sat–Thu 9–7 · Fri 3–7"
    : "Sat–Fri, 9am–9pm";

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const stops: Array<() => void> = [];
    const ctx = gsap.context(() => {
      const ledgerCells = [...root.querySelectorAll<HTMLElement>("[data-ledger-cell]")];
      if (ledgerCells.length > 0) {
        stops.push(
          playOnEnter(ledgerCells[0], () => {
            const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
            tl.fromTo(
              ledgerCells,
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
      }

      root.querySelectorAll<HTMLElement>("[data-media-reveal]").forEach((frame) => {
        const img = frame.querySelector("img");
        stops.push(
          playOnEnter(frame, () => {
            const tl = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });
            tl.fromTo(
              frame,
              { clipPath: "inset(8% 4% round 28px)", opacity: 0.45 },
              {
                clipPath: "inset(0% 0% round 28px)",
                opacity: 1,
                duration: 0.85,
                immediateRender: false,
                clearProps: "clipPath,opacity",
              },
              0,
            );
            if (img) {
              tl.fromTo(
                img,
                { scale: 1.09 },
                {
                  scale: 1,
                  duration: 1.05,
                  ease: "power2.out",
                  immediateRender: false,
                  clearProps: "transform",
                },
                0,
              );
            }
            return tl;
          }),
        );
      });

      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px)", () => {
        root.querySelectorAll<HTMLElement>("[data-media-reveal]").forEach((frame, idx) => {
          gsap.fromTo(
            frame,
            { y: idx % 2 === 0 ? -12 : 12 },
            {
              y: idx % 2 === 0 ? 12 : -12,
              ease: "none",
              scrollTrigger: {
                trigger: frame,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });
      });
      stops.push(() => mm.revert());

      root.querySelectorAll<HTMLElement>("[data-chapter]").forEach((chapter) => {
        const heading = chapter.querySelector("[data-chapter-heading]");
        const items = [...chapter.querySelectorAll<HTMLElement>("[data-chapter-item]")];
        stops.push(
          playOnEnter(chapter, () => {
            const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
            if (heading) {
              tl.fromTo(
                heading,
                { opacity: 0, y: 22 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.6,
                  immediateRender: false,
                  clearProps: "opacity,transform",
                },
                0,
              );
            }
            if (items.length > 0) {
              tl.fromTo(
                items,
                { opacity: 0, y: 16 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.5,
                  stagger: 0.06,
                  immediateRender: false,
                  clearProps: "opacity,transform",
                },
                0.12,
              );
            }
            return tl;
          }),
        );
      });

      const closeCard = root.querySelector<HTMLElement>("[data-close-card]");
      if (closeCard) {
        stops.push(
          playOnEnter(closeCard, () => {
            const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
            tl.fromTo(
              closeCard,
              { opacity: 0, y: 26 },
              {
                opacity: 1,
                y: 0,
                duration: 0.65,
                immediateRender: false,
                clearProps: "opacity,transform",
              },
            );
            return tl;
          }),
        );
      }
    }, root);

    return () => {
      stops.forEach((stop) => stop());
      ctx.revert();
    };
  }, []);

  return (
    <PagesShell>
      <div ref={rootRef}>
        <PageHero
          photo={PHOTO.bar}
          crumbs={[
            { label: "Home", href: "/" },
            { label: "Areas we serve", href: "/location" },
            { label: name },
          ]}
          title={emphasizeAreaTitle(page.h1, name)}
          sub={heroSub}
          extra={
            <div className={styles.actions}>
              <Button href="/contact">Enroll Now</Button>
              <Button href="/courses" variant="ghost">
                See Upcoming Batches
              </Button>
              <Button href={TEL} variant="ghost">
                Call: +880 1810-545545
              </Button>
            </div>
          }
        />

        <section className={`${layout.g} ${detailStyles.ledgerSec}`}>
          <div className={layout.in}>
            <dl className={detailStyles.ledger}>
              <div className={detailStyles.ledgerCell} data-ledger-cell>
                <dt className={detailStyles.ledgerLabel}>Neighbourhood</dt>
                <dd className={detailStyles.ledgerValue}>{areaCard?.[3] ?? name}</dd>
              </div>
              <div className={detailStyles.ledgerCell} data-ledger-cell>
                <dt className={detailStyles.ledgerLabel}>Commute</dt>
                <dd className={detailStyles.ledgerValue}>
                  {areaCard?.[4] ?? routeRows[0]?.[1] ?? "Indira Road, Farmgate"}
                </dd>
              </div>
              <div className={detailStyles.ledgerCell} data-ledger-cell>
                <dt className={detailStyles.ledgerLabel}>Batch size</dt>
                <dd className={detailStyles.ledgerValue}>{batchFact}</dd>
              </div>
              <div className={detailStyles.ledgerCell} data-ledger-cell>
                <dt className={detailStyles.ledgerLabel}>Campus hours</dt>
                <dd className={detailStyles.ledgerValue}>{hoursLedgerValue}</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className={`${styles.section} ${layout.g}`}>
          <div className={`${layout.in} ${styles.split} ${detailStyles.splitWrap}`}>
            <div className={detailStyles.main}>
              <figure className={detailStyles.leadMedia} data-media-reveal>
                <Image
                  src={media.lead.src}
                  alt={media.lead.alt}
                  fill
                  sizes="(max-width: 900px) 100vw, 60vw"
                  className={detailStyles.mediaImg}
                />
                <figcaption className={detailStyles.mediaCaption}>
                  {media.lead.caption}
                </figcaption>
              </figure>

              {leadChapter ? (
                <section className={detailStyles.chapter} data-chapter>
                  <p className={detailStyles.chapterTag}>Campus overview</p>
                  {leadChapter.heading ? (
                    <h2 className={detailStyles.chapterTitle} data-chapter-heading>
                      {emphasizeLast(leadChapter.heading)}
                    </h2>
                  ) : null}
                  <div className={detailStyles.copyStack}>
                    {leadChapter.paragraphs.map((text, idx) => (
                      <p
                        key={idx}
                        data-chapter-item
                        className={idx === 0 ? detailStyles.accentLead : undefined}
                      >
                        <ParagraphParts text={text} />
                      </p>
                    ))}
                  </div>
                </section>
              ) : null}

              {routeRows.length > 0 ? (
                <section className={detailStyles.chapter} data-chapter>
                  <p className={detailStyles.chapterTag}>Route guide</p>
                  <h2 className={detailStyles.chapterTitle} data-chapter-heading>
                    {emphasizeLast(routeHeading)}
                  </h2>
                  <table className={detailStyles.routeTable} aria-label={routeHeading}>
                    <tbody>
                      {routeRows.map(([label, value], idx) => (
                        <tr key={label} className={detailStyles.routeRow} data-chapter-item>
                          <th scope="row" className={detailStyles.routeHead}>
                            <span className={detailStyles.routeIndex} aria-hidden="true">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            {label}
                          </th>
                          <td className={detailStyles.routeValue}>{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              ) : null}

              {storyChapters.map((chapter, idx) => {
                const isLastStory = idx === storyChapters.length - 1;
                return (
                  <section
                    key={chapter.heading ?? idx}
                    className={detailStyles.chapter}
                    data-chapter
                  >
                    <p className={detailStyles.chapterTag}>
                      {String(idx + 1).padStart(2, "0")} · Local context
                    </p>
                    {chapter.heading ? (
                      <h2 className={detailStyles.chapterTitle} data-chapter-heading>
                        {emphasizeLast(chapter.heading)}
                      </h2>
                    ) : null}
                    <div className={detailStyles.copyStack}>
                      {chapter.paragraphs.map((text, pIdx) => (
                        <p key={pIdx} data-chapter-item>
                          <ParagraphParts text={text} />
                        </p>
                      ))}
                    </div>
                    {isLastStory ? (
                      <figure className={detailStyles.inlineMedia} data-media-reveal>
                        <Image
                          src={media.secondary.src}
                          alt={media.secondary.alt}
                          fill
                          sizes="(max-width: 900px) 100vw, 60vw"
                          className={detailStyles.mediaImg}
                        />
                        <figcaption className={detailStyles.mediaCaption}>
                          {media.secondary.caption}
                        </figcaption>
                      </figure>
                    ) : null}
                  </section>
                );
              })}

              <section className={detailStyles.feesWrap} data-chapter>
                <p className={detailStyles.chapterTag}>Programs & tuition</p>
                <h2 className={detailStyles.chapterTitle} data-chapter-heading>
                  Barista courses and <em>fees</em> at DSCA
                </h2>
                <CourseCompareTable
                  rows={courseCompareRows(COURSES, listCourseDetailSlugs())}
                  surface
                />
              </section>

              {faqItems.length > 0 ? (
                <section className={detailStyles.faqWrap} data-chapter>
                  <p className={detailStyles.chapterTag}>Questions</p>
                  <h2 className={detailStyles.chapterTitle} data-chapter-heading>
                    {emphasizeLast(faqHeading)}
                  </h2>
                  <FaqList items={faqItems} />
                </section>
              ) : null}

              {closeHeading ? (
                <section className={detailStyles.closeCard} data-close-card>
                  <p className={detailStyles.closeEyebrow}>Start from {name}</p>
                  <h2 className={detailStyles.closeTitle}>{emphasizeLast(closeHeading)}</h2>
                  {closeBody ? (
                    <p className={detailStyles.closeBody}>
                      <ParagraphParts text={closeBody} />
                    </p>
                  ) : null}
                  <div className={detailStyles.closeActions}>
                    <Button href="/contact">Enroll Now</Button>
                    <Button href="/courses" variant="ghost">
                      See Upcoming Batches
                    </Button>
                    <Button href={TEL} variant="ghost">
                      Call: +880 1810-545545
                    </Button>
                  </div>
                  <address className={detailStyles.closeMeta}>
                    <div>
                      <strong>Dhaka Specialty Coffee Academy (DSCA)</strong>
                      {ADDRESS}
                    </div>
                    <div>
                      <strong>Contact & Hours</strong>
                      Phone: <a href={TEL}>+880 1810-545545</a>
                      <br />
                      Email:{" "}
                      <a href="mailto:dhakaspecialitycoffeeacademy@gmail.com">
                        dhakaspecialitycoffeeacademy@gmail.com
                      </a>
                      <br />
                      Hours: {hoursRow}
                    </div>
                  </address>
                </section>
              ) : null}
            </div>

            <aside className={styles.aside}>
              <div className={`${detailStyles.asideCard} ${detailStyles.asideGold}`}>
                <p className={styles.eyebrow} style={{ color: "#073b2b" }}>
                  Visit the academy
                </p>
                <p className={detailStyles.asideTitle}>Indira Road, Farmgate</p>
                <div className={detailStyles.asidePhoto}>
                  <Image
                    src={PHOTO.int1}
                    alt="Dhaka Specialty Coffee Academy, Indira Road, Farmgate"
                    fill
                    sizes="(max-width: 900px) 100vw, 380px"
                    className={detailStyles.mediaImg}
                  />
                </div>
                <p className={detailStyles.asideCopy}>
                  {ADDRESS}
                  <br />
                  {hoursRow}
                </p>
                <Button href={GMAP} variant="dark">
                  Google Maps
                </Button>
              </div>

              <div className={`${detailStyles.asideCard} ${detailStyles.asidePaper}`}>
                <p className={styles.eyebrow}>Quick links</p>
                <div className={detailStyles.asideLinks}>
                  <Link href={coursePath("intermediate")} className={detailStyles.asideLink}>
                    <span>3-Day Barista Intermediate</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link href="/courses" className={detailStyles.asideLink}>
                    <span>Full barista course guide</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link href="/trainers" className={detailStyles.asideLink}>
                    <span>Meet our trainers</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link href={locationPath()} className={detailStyles.asideLink}>
                    <span>All Dhaka areas we serve</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
                <Button href="/contact">Enroll now</Button>
              </div>
            </aside>
          </div>
        </section>

        <PageCta content={PAGE_CTA_DIRECTIONS} />
      </div>
    </PagesShell>
  );
}
