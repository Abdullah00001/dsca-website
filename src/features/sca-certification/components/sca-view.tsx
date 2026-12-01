/**
 * @fileoverview SCA Certification editorial landing page (/sca-certification) with GSAP.
 * @module features/sca-certification/components/sca-view
 */

"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FaqList } from "@/components/page/faq-list";
import { PageHero } from "@/components/page/page-hero";
import { PagesShell } from "@/components/page/pages-shell";
import styles from "@/components/page/pages.module.css";
import { Button } from "@/components/ui/button";
import { playOnEnter } from "@/features/courses/lib/courses-motion";
import { PHOTO, postPath } from "@/libs/catalog";
import layout from "@/styles/layout.module.css";
import {
  SCA_ABROAD,
  SCA_BANGLADESH,
  SCA_CAREER_PATHS,
  SCA_COURSES,
  SCA_FAQS,
  SCA_FINAL_CTA,
  SCA_HERO,
  SCA_STEPS,
  SCA_TRACKS,
  SCA_WHAT,
  SCA_WHATSAPP,
} from "../lib/sca-content";
import scaStyles from "./sca-view.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Full SCA Certification landing page matching sections 1-10 of the DSCA brief.
 */
export function ScaView() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const stops: Array<() => void> = [];
    const ctx = gsap.context(() => {
      root.querySelectorAll<HTMLElement>("[data-sca-reveal]").forEach((block) => {
        const items = [...block.querySelectorAll<HTMLElement>("[data-sca-item]")];
        stops.push(
          playOnEnter(block, () => {
            const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
            if (items.length > 0) {
              tl.fromTo(
                items,
                { opacity: 0, y: 20 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.55,
                  stagger: 0.06,
                  immediateRender: false,
                  clearProps: "opacity,transform",
                },
              );
            }
            return tl;
          }),
        );
      });

      root.querySelectorAll<HTMLElement>("[data-sca-photo]").forEach((frame) => {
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
    <PagesShell>
      <div ref={rootRef}>
        <PageHero
          photo={PHOTO.bar}
          crumbs={[...SCA_HERO.crumbs]}
          title={
            <>
              {SCA_HERO.titleLead} <em className="it">{SCA_HERO.titleAccent}</em>
            </>
          }
          sub={SCA_HERO.subhead}
          extra={
            <>
              <div className={styles.actions}>
                <Button href={SCA_HERO.primaryCta.href}>{SCA_HERO.primaryCta.label}</Button>
                <Button href={SCA_HERO.secondaryCta.href} variant="ghost">
                  {SCA_HERO.secondaryCta.label}
                </Button>
              </div>
              <ul className={scaStyles.heroTrust}>
                {SCA_HERO.trust.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </>
          }
        />

        {/* Section 2: What is SCA certification? */}
        <section className={`${styles.section} ${layout.g}`} data-sca-reveal>
          <div className={`${layout.in} ${scaStyles.whatSplit}`}>
            <div className={scaStyles.proseCol}>
              <p className={styles.eyebrow} data-sca-item>
                {SCA_WHAT.eyebrow}
              </p>
              <h2 className={styles.display} data-sca-item>
                {SCA_WHAT.titleLead} <em className="it">{SCA_WHAT.titleAccent}</em>
              </h2>
              {SCA_WHAT.paragraphs.map((text) => (
                <p key={text} className={scaStyles.bodyCopy} data-sca-item>
                  {text}
                </p>
              ))}
              <blockquote className={scaStyles.calloutQuote} data-sca-item>
                {SCA_WHAT.callout}
              </blockquote>
            </div>

            <div className={scaStyles.moduleCard} data-sca-item>
              <div>
                <p className={scaStyles.moduleGroupLabel}>Barista Skills levels</p>
                <div className={scaStyles.levelRow}>
                  {SCA_WHAT.levels.map((level, idx) => (
                    <div key={level} className={scaStyles.levelTile}>
                      <span className={scaStyles.levelNum}>
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className={scaStyles.levelName}>{level}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className={scaStyles.moduleGroupLabel}>Additional SCA CSP modules</p>
                <div className={scaStyles.chipWrap}>
                  {SCA_WHAT.otherModules.map((mod) => (
                    <span key={mod} className={scaStyles.chip}>
                      {mod}
                    </span>
                  ))}
                </div>
              </div>
              <p className={scaStyles.diplomaNote}>
                Each certificate counts toward an SCA Skills Diploma as your coffee career grows.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Pick your track */}
        <section className={`${styles.section} ${styles.band} ${layout.g}`} data-sca-reveal>
          <div className={layout.in}>
            <p className={styles.eyebrow} data-sca-item>
              {SCA_TRACKS.eyebrow}
            </p>
            <h2 className={styles.display} data-sca-item>
              {SCA_TRACKS.titleLead} <em className="it">{SCA_TRACKS.titleAccent}</em>
            </h2>
            <p className={styles.sub} data-sca-item>
              {SCA_TRACKS.lead}
            </p>

            <div className={scaStyles.trackGrid}>
              {SCA_TRACKS.items.map((item) => (
                <a
                  key={item.id}
                  href={item.target}
                  data-sca-item
                  className={`${scaStyles.trackCard} ${
                    item.tone === "forest" ? scaStyles.trackForest : scaStyles.trackPaper
                  }`}
                >
                  <div>
                    <span className={scaStyles.trackTag}>{item.tag}</span>
                    <h3 className={scaStyles.trackTitle}>{item.title}</h3>
                    <p className={scaStyles.trackBody}>{item.body}</p>
                  </div>
                  <span className={scaStyles.trackJump}>
                    <span>{item.jump}</span>
                    <span aria-hidden="true">↓</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Why SCA helps in Bangladesh */}
        <section id={SCA_BANGLADESH.id} className={`${styles.section} ${layout.g}`} data-sca-reveal>
          <div className={`${layout.in} ${scaStyles.benefitSplit}`}>
            <div className={scaStyles.proseCol}>
              <p className={styles.eyebrow} data-sca-item>
                {SCA_BANGLADESH.eyebrow}
              </p>
              <h2 className={styles.display} data-sca-item>
                {SCA_BANGLADESH.titleLead} <em className="it">{SCA_BANGLADESH.titleAccent}</em>
              </h2>
              <ol className={scaStyles.benefitList}>
                {SCA_BANGLADESH.points.map((point, idx) => (
                  <li key={point.title} className={scaStyles.benefitRow} data-sca-item>
                    <span className={scaStyles.benefitIndex}>
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className={scaStyles.benefitTitle}>{point.title}</h3>
                      <p className={scaStyles.benefitBody}>{point.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div style={{ marginTop: 8 }} data-sca-item>
                <Button href={SCA_BANGLADESH.cta.href}>{SCA_BANGLADESH.cta.label}</Button>
              </div>
            </div>

            <figure className={scaStyles.photoCard} data-sca-photo>
              <Image
                src={SCA_BANGLADESH.photo}
                alt={SCA_BANGLADESH.photoAlt}
                fill
                sizes="(max-width: 900px) 100vw, 45vw"
                className={scaStyles.photoImg}
              />
              <figcaption className={scaStyles.photoCaption}>
                {SCA_BANGLADESH.photoCaption}
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Section 5: Why SCA helps abroad */}
        <section
          id={SCA_ABROAD.id}
          className={`${styles.section} ${scaStyles.abroadBand} ${layout.g}`}
          data-sca-reveal
        >
          <div className={`${layout.in} ${scaStyles.benefitSplit}`}>
            <figure className={scaStyles.photoCard} data-sca-photo>
              <Image
                src={SCA_ABROAD.photo}
                alt={SCA_ABROAD.photoAlt}
                fill
                sizes="(max-width: 900px) 100vw, 45vw"
                className={scaStyles.photoImg}
              />
              <figcaption className={scaStyles.photoCaption}>{SCA_ABROAD.photoCaption}</figcaption>
            </figure>

            <div className={scaStyles.proseCol}>
              <p className={`${styles.eyebrow} ${scaStyles.eyebrowGold}`} data-sca-item>
                {SCA_ABROAD.eyebrow}
              </p>
              <h2 className={styles.display} style={{ color: "#ffffff" }} data-sca-item>
                {SCA_ABROAD.titleLead}{" "}
                <em className="it" style={{ color: "#ffe08a" }}>
                  {SCA_ABROAD.titleAccent}
                </em>
              </h2>
              <ol className={scaStyles.benefitList}>
                {SCA_ABROAD.points.map((point, idx) => (
                  <li key={point.title} className={scaStyles.benefitRow} data-sca-item>
                    <span className={scaStyles.benefitIndex}>
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className={scaStyles.benefitTitle}>{point.title}</h3>
                      <p className={scaStyles.benefitBody}>{point.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className={scaStyles.honestBox} data-sca-item>
                <strong>{SCA_ABROAD.honestNoteTitle}</strong>
                <p>{SCA_ABROAD.honestNoteBody}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: SCA courses at DSCA */}
        <section className={`${styles.section} ${layout.g}`} data-sca-reveal>
          <div className={layout.in}>
            <p className={styles.eyebrow} data-sca-item>
              {SCA_COURSES.eyebrow}
            </p>
            <h2 className={styles.display} data-sca-item>
              {SCA_COURSES.titleLead} <em className="it">{SCA_COURSES.titleAccent}</em>
            </h2>
            <p className={styles.sub} style={{ marginBottom: 28 }} data-sca-item>
              {SCA_COURSES.lead}
            </p>

            <div className={scaStyles.tableSurface} data-sca-item>
              <div className={scaStyles.tableScroll}>
                <table className={scaStyles.courseTable} aria-label="SCA courses at DSCA">
                  <thead>
                    <tr>
                      <th scope="col">DSCA course</th>
                      <th scope="col">Best for</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SCA_COURSES.rows.map((row) => (
                      <tr key={row.name}>
                        <td className={scaStyles.courseName}>
                          <Link href={row.href}>{row.name}</Link>
                        </td>
                        <td>{row.bestFor}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={scaStyles.tableFoot} data-sca-item>
              <p className={styles.sub} style={{ margin: 0 }}>
                <strong>{SCA_COURSES.notSure}</strong> Message us and we will confirm the fit.
              </p>
              <div className={styles.actions} style={{ margin: 0 }}>
                <Button href={SCA_COURSES.cta.href} variant="line">
                  {SCA_COURSES.cta.label}
                </Button>
                <Button href={SCA_WHATSAPP}>Ask on WhatsApp</Button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 7: How it works */}
        <section className={`${styles.section} ${styles.band} ${layout.g}`} data-sca-reveal>
          <div className={layout.in}>
            <p className={styles.eyebrow} data-sca-item>
              {SCA_STEPS.eyebrow}
            </p>
            <h2 className={styles.display} data-sca-item>
              {SCA_STEPS.titleLead} <em className="it">{SCA_STEPS.titleAccent}</em>
            </h2>

            <ol className={scaStyles.stepsGrid} style={{ listStyle: "none", padding: 0 }}>
              {SCA_STEPS.steps.map((step) => (
                <li key={step.num} className={scaStyles.stepCard} data-sca-item>
                  <span className={scaStyles.stepBadge}>{step.num}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Section 8: Student pathways */}
        <section className={`${styles.section} ${layout.g}`} data-sca-reveal>
          <div className={layout.in}>
            <p className={styles.eyebrow} data-sca-item>
              {SCA_CAREER_PATHS.eyebrow}
            </p>
            <h2 className={styles.display} data-sca-item>
              {SCA_CAREER_PATHS.titleLead} <em className="it">{SCA_CAREER_PATHS.titleAccent}</em>
            </h2>
            <p className={styles.sub} data-sca-item>
              {SCA_CAREER_PATHS.lead}
            </p>

            <div className={scaStyles.pathsWrap}>
              {SCA_CAREER_PATHS.groups.map((group) => (
                <div key={group.heading}>
                  <h3 className={scaStyles.pathGroupTitle} data-sca-item>
                    {group.heading}
                  </h3>
                  <div className={scaStyles.pathGrid}>
                    {group.items.map((item) => (
                      <article key={item.role} className={scaStyles.pathCard} data-sca-item>
                        <div className={scaStyles.pathCover}>
                          <Image
                            src={item.image}
                            alt={item.alt}
                            fill
                            sizes="(max-width: 900px) 100vw, 33vw"
                            className={scaStyles.photoImg}
                          />
                        </div>
                        <div className={scaStyles.pathBody}>
                          <span className={scaStyles.pathPlace}>{item.place}</span>
                          <h4>{item.role}</h4>
                          <p>{item.summary}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))}

              <div className={scaStyles.storyBandFoot} data-sca-item>
                <div>
                  <strong>{SCA_CAREER_PATHS.ctaLead}</strong>
                </div>
                <Button href={SCA_WHATSAPP} variant="dark">
                  {SCA_CAREER_PATHS.ctaLabel}
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 9: FAQ */}
        <section className={`${styles.section} ${styles.band} ${layout.g}`}>
          <div className={`${layout.in} ${scaStyles.faqSplit}`}>
            <div className={scaStyles.faqHead}>
              <p className={styles.eyebrow}>FAQ</p>
              <h2 className={styles.display}>
                Frequently asked <em className="it">questions</em>
              </h2>
              <div className={scaStyles.relatedLinks}>
                <Link href="/courses">All courses</Link>
                <Link href="/certificate">Verify certificate</Link>
                <Link href="/trainers">Our trainers</Link>
                <Link href={postPath("course")}>Barista course guide</Link>
                <Link href="/contact">Contact DSCA</Link>
              </div>
            </div>
            <FaqList items={SCA_FAQS} />
          </div>
        </section>

        {/* Section 10: Final WhatsApp CTA */}
        <section className={`${scaStyles.finalBand} ${layout.g}`}>
          <div className={`${layout.in} ${scaStyles.finalInner}`}>
            <p className={styles.eyebrow} style={{ color: "#ffd666" }}>
              {SCA_FINAL_CTA.eyebrow}
            </p>
            <h2 className={scaStyles.finalTitle}>
              {SCA_FINAL_CTA.titleLead} <em>{SCA_FINAL_CTA.titleAccent}</em>
            </h2>
            <p className={scaStyles.finalBody}>{SCA_FINAL_CTA.body}</p>
            <Button href={SCA_FINAL_CTA.ctaHref} size="big">
              {SCA_FINAL_CTA.ctaLabel}
            </Button>
          </div>
        </section>
      </div>
    </PagesShell>
  );
}

