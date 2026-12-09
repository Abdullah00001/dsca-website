/**
 * @fileoverview Syllabus column, insights, benefits, trainer block, and fee card.
 * @module features/courses/components/course-detail-section
 */

"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { Button } from "@/components/ui/button";
import { CourseFeeCard } from "@/features/courses/components/course-fee-card";
import { playOnEnter } from "@/features/courses/lib/courses-motion";
import { COURSE_DETAIL_CONTENT } from "@/features/courses/lib/detail-content";
import { COURSE_IMAGE, type CatalogCourse } from "@/features/courses/lib";
import type { CourseDetail } from "@/features/courses/types/course-detail";
import type { PublicTrainer } from "@/features/trainers/lib/trainers-public";
import styles from "@/components/page/pages.module.css";
import layout from "@/styles/layout.module.css";
import detailStyles from "@/features/courses/components/course-detail-section.module.css";

/**
 * Props for {@link CourseDetailSection}.
 */
export type CourseDetailSectionProps = {
  course: CatalogCourse;
  detail?: CourseDetail;
  /** Batch row in the fee card. */
  batchValue?: string;
  /** Next-batch row in the fee card. */
  nextValue?: string;
  trainers?: readonly PublicTrainer[];
};

/** Emphasizes `accent` or last word with `<em className="it">`. */
function emphasize(text: string, accent?: string) {
  if (accent) {
    const idx = text.indexOf(accent);
    if (idx >= 0) {
      return (
        <>
          {text.slice(0, idx)}
          <em className="it">{accent}</em>
          {text.slice(idx + accent.length)}
        </>
      );
    }
  }
  const last = text.lastIndexOf(" ");
  if (last < 0) return text;
  return (
    <>
      {text.slice(0, last)} <em className="it">{text.slice(last + 1)}</em>
    </>
  );
}

/**
 * Session photo, market editorial quote, audience, syllabus, day plan,
 * numbered benefits ledger, trainer roster preview, and sticky fee card.
 *
 * @param props - Course record and optional rich detail document.
 * @returns Detail section.
 */
export function CourseDetailSection({
  course,
  detail,
  batchValue,
  nextValue,
  trainers = [],
}: CourseDetailSectionProps) {
  const copy = COURSE_DETAIL_CONTENT;
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const stops: Array<() => void> = [];
    const ctx = gsap.context(() => {
      const photo = root.querySelector<HTMLElement>("[data-course-photo]");
      if (photo) {
        const img = photo.querySelector("img");
        stops.push(
          playOnEnter(photo, () => {
            const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
            tl.fromTo(
              photo,
              { clipPath: "inset(8% 4% round 28px)", opacity: 0.4 },
              {
                clipPath: "inset(0% 0% round 28px)",
                opacity: 1,
                duration: 0.9,
                ease: "power4.out",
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
                  duration: 1.15,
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
      }

      root.querySelectorAll<HTMLElement>("[data-reveal-group]").forEach((group) => {
        const items = [...group.querySelectorAll<HTMLElement>("[data-reveal-item]")];
        if (items.length === 0) {
          return;
        }
        stops.push(
          playOnEnter(group, () => {
            const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
            tl.fromTo(
              items,
              { opacity: 0, y: 22 },
              {
                opacity: 1,
                y: 0,
                duration: 0.6,
                stagger: 0.07,
                immediateRender: false,
                clearProps: "opacity,transform",
              },
            );
            return tl;
          }),
        );
      });
    }, root);

    return () => {
      stops.forEach((stop) => stop());
      ctx.revert();
    };
  }, []);

  return (
    <section ref={rootRef} className={`${styles.section} ${layout.g}`}>
      <div className={`${layout.in} ${styles.split}`}>
        <div className={detailStyles.main}>
          <div
            data-course-photo
            className={`${styles.photo} ${styles.photoWide} ${detailStyles.heroPhoto}`}
          >
            <Image
              src={COURSE_IMAGE[course.id] ?? "/assets/courses/10_days.webp"}
              alt={`${course.n} in session`}
              fill
              sizes="(max-width: 900px) 100vw, 60vw"
            />
            <span>
              {copy.photoPrefix} {course.n} {copy.photoSuffix}
            </span>
          </div>

          {detail?.quote ? (
            <blockquote className={detailStyles.quote}>
              <span className={detailStyles.quoteMark} aria-hidden="true">
                “
              </span>
              <p className={detailStyles.quoteText}>{detail.quote.text}</p>
            </blockquote>
          ) : null}

          {detail?.audience ? (
            <div className={detailStyles.block}>
              <p className={styles.eyebrow}>Who it fits</p>
              <h2 className={styles.display}>
                {emphasize(detail.audience.title, detail.audience.accent)}
              </h2>
              <p className={detailStyles.audienceBody}>{detail.audience.body}</p>
            </div>
          ) : null}

          <div className={detailStyles.block} data-reveal-group>
            <p className={styles.eyebrow}>Curriculum</p>
            <h2 className={styles.display}>
              {detail?.learn ? (
                emphasize(detail.learn.title, detail.learn.accent)
              ) : (
                <>
                  {copy.learnLead} <em className="it">{copy.learnAccent}</em>
                </>
              )}
            </h2>
            <ol className={detailStyles.learnList}>
              {course.learn.map((item, index) => (
                <li
                  key={item}
                  className={detailStyles.learnRow}
                  data-reveal-item
                >
                  <span className={detailStyles.learnIndex}>0{index + 1}</span>
                  <span className={detailStyles.learnCopy}>{item}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className={detailStyles.block} data-reveal-group>
            <p className={styles.eyebrow}>Schedule</p>
            <h2 className={styles.display} style={{ marginBottom: 8 }}>
              {copy.planLead} <em className="it">{copy.planAccent}</em>
            </h2>
            <div className={detailStyles.planWrap}>
              {course.plan.map(([when, what]) => (
                <div
                  key={when}
                  className={`${styles.plan} ${detailStyles.planRow}`}
                  data-reveal-item
                >
                  <b>{when}</b>
                  <span>{what}</span>
                </div>
              ))}
            </div>
          </div>

          {detail?.why ? (
            <div className={detailStyles.block} data-reveal-group>
              <p className={styles.eyebrow}>The DSCA Standard</p>
              <h2 className={styles.display}>
                {emphasize(detail.why.title, detail.why.accent)}
              </h2>
              <p className={styles.sub}>{detail.why.body}</p>
              <ol className={detailStyles.reasons}>
                {detail.why.benefits.map((benefit, index) => (
                  <li
                    key={benefit}
                    className={detailStyles.reason}
                    data-reveal-item
                  >
                    <span className={detailStyles.reasonIndex}>0{index + 1}</span>
                    <p className={detailStyles.reasonBody}>{benefit}</p>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {detail?.trainer ? (
            <div className={detailStyles.trainerBand}>
              <div className={detailStyles.avatars} aria-hidden="true">
                {trainers.map((trainer) => (
                  <span key={trainer.key} className={detailStyles.avatar}>
                    <Image
                      src={trainer.image}
                      alt=""
                      fill
                      sizes="56px"
                      className={detailStyles.avatarImg}
                    />
                  </span>
                ))}
              </div>
              <div className={detailStyles.trainerCopy}>
                <h2 className={detailStyles.trainerTitle}>
                  {emphasize(detail.trainer.title, detail.trainer.accent)}
                </h2>
                <p className={detailStyles.trainerBody}>
                  {detail.trainer.name
                    ? `Lead trainer: ${detail.trainer.name}`
                    : "Taught by DSCA's practicing coffee professionals in Farmgate, Dhaka."}
                </p>
              </div>
              <Button href={detail.trainer.cta.href} variant="line">
                {detail.trainer.cta.label}
              </Button>
            </div>
          ) : null}
        </div>

        <CourseFeeCard
          course={course}
          eyebrow={detail?.fees?.title}
          batchValue={batchValue}
          nextValue={nextValue}
        />
      </div>
    </section>
  );
}
