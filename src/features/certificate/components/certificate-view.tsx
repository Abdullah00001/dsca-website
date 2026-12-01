/**
 * @fileoverview Organic editorial certificate verification view (/certificate) with GSAP reveals.
 * @module features/certificate/components/certificate-view
 */

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PagesShell } from "@/components/page/pages-shell";
import styles from "@/components/page/pages.module.css";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import btn from "@/components/ui/button/button.module.css";
import { Marquee } from "@/components/ui/marquee";
import { PageCta } from "@/components/ui/page-cta";
import { playOnEnter } from "@/features/courses/lib/courses-motion";
import { HOME_MARQUEE_ITEMS } from "@/features/home/lib/marquee-content";
import { WHATSAPP } from "@/libs/catalog";
import { PAGE_CTA_ENROLL } from "@/libs/page-cta";
import layout from "@/styles/layout.module.css";
import { PHOTO } from "../lib";
import certStyles from "../styles/certificate-view.module.css";

gsap.registerPlugin(ScrollTrigger);

const SAMPLE_CERT_ID = "DSCA-2026-0001";

const STEPS = [
  [
    "01",
    "Find the number",
    "Locate the DSCA serial code printed at the bottom of your physical or digital certificate.",
  ],
  [
    "02",
    "Enter it above",
    "Type the code exactly as shown, or test the format with our sample ID, then press Verify.",
  ],
  [
    "03",
    "Confirm the record",
    "Holder name, completed program, and issue date appear immediately for employer checks.",
  ],
] as const;

/**
 * Certificate verification page with GSAP reveals and SCA certification cross-link.
 */
export function CertificateView() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [certInput, setCertInput] = useState("");
  const [result, setResult] = useState<"ok" | "bad" | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const stops: Array<() => void> = [];
    const ctx = gsap.context(() => {
      const heroItems = [...root.querySelectorAll<HTMLElement>("[data-cert-hero]")];
      const specimen = root.querySelector<HTMLElement>(`.${certStyles.specimenCard}`);
      const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      if (heroItems.length > 0) {
        heroTl.fromTo(
          heroItems,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.08,
            clearProps: "opacity,transform",
          },
        );
      }

      if (specimen) {
        heroTl.fromTo(
          specimen,
          { opacity: 0, y: 28, rotate: 4 },
          {
            opacity: 1,
            y: 0,
            rotate: 1.5,
            duration: 0.85,
            ease: "power4.out",
            clearProps: "opacity,transform",
          },
          0.12,
        );
      }

      const ledgerCells = [...root.querySelectorAll<HTMLElement>("[data-cert-ledger]")];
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

      const stepRows = [...root.querySelectorAll<HTMLElement>("[data-cert-step]")];
      if (stepRows.length > 0) {
        stops.push(
          playOnEnter(stepRows[0], () => {
            const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
            tl.fromTo(
              stepRows,
              { opacity: 0, y: 18 },
              {
                opacity: 1,
                y: 0,
                duration: 0.55,
                stagger: 0.08,
                immediateRender: false,
                clearProps: "opacity,transform",
              },
            );
            return tl;
          }),
        );
      }

      const frame = root.querySelector<HTMLElement>(`.${certStyles.campusFrame}`);
      if (frame) {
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
      }

      const scaCard = root.querySelector<HTMLElement>(`.${certStyles.scaCard}`);
      if (scaCard) {
        stops.push(
          playOnEnter(scaCard, () => {
            const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
            tl.fromTo(
              scaCard,
              { opacity: 0, y: 24 },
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

  const verifyValue = (raw: string) => {
    const clean = raw.trim().toUpperCase();
    setResult(clean === SAMPLE_CERT_ID ? "ok" : "bad");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    verifyValue(certInput);
  };

  const handleTrySample = () => {
    setCertInput(SAMPLE_CERT_ID);
    verifyValue(SAMPLE_CERT_ID);
  };

  return (
    <PagesShell>
      <div ref={rootRef}>
        <header className={`${styles.hero} ${styles.heroPhoto} ${layout.g} ${certStyles.certHero}`}>
          <Image
            src={PHOTO.lounge}
            alt="DSCA training lounge on Indira Road, Farmgate"
            fill
            priority
            sizes="100vw"
            className={styles.heroBg}
          />
          <div className={`${styles.heroInner} ${layout.in} ${certStyles.heroGrid}`}>
            <div className={certStyles.heroCopy}>
              <div data-cert-hero>
                <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Certificate" }]} />
              </div>
              <h1 className={styles.title} data-cert-hero>
                Verify a <em className="it">DSCA</em> certificate
              </h1>
              <p className={styles.sub} data-cert-hero>
                Enter the certificate number printed on the certificate to confirm it is genuine.
              </p>

              <form className={certStyles.verifyForm} onSubmit={handleSubmit} data-cert-hero>
                <div className={certStyles.verifyInputWrap}>
                  <label htmlFor="cid" style={{ position: "absolute", left: -9999 }}>
                    Certificate number
                  </label>
                  <input
                    id="cid"
                    name="cid"
                    type="text"
                    value={certInput}
                    onChange={(event) => setCertInput(event.target.value)}
                    placeholder={`e.g. ${SAMPLE_CERT_ID}`}
                    className={certStyles.verifyInput}
                  />
                </div>
                <button className={`${btn.btn} ${btn.dark}`} type="submit">
                  <span>Verify</span>
                  <i className={btn.icon}>→</i>
                </button>
              </form>

              <div className={certStyles.sampleRow} data-cert-hero>
                <span>Test lookup with sample ID:</span>
                <button
                  type="button"
                  onClick={handleTrySample}
                  className={certStyles.sampleBtn}
                >
                  {SAMPLE_CERT_ID}
                </button>
              </div>

              {result === "ok" ? (
                <div className={`${certStyles.resultCard} ${certStyles.resultOk}`} role="status">
                  <div className={certStyles.resultHead}>
                    <h2 className={certStyles.resultTitle}>Certificate verified</h2>
                    <span className={`${certStyles.resultBadge} ${certStyles.badgeOk}`}>
                      Authentic
                    </span>
                  </div>
                  <dl className={certStyles.resultMeta}>
                    <div>
                      <dt>Student</dt>
                      <dd>Sample Student</dd>
                    </div>
                    <div>
                      <dt>Course</dt>
                      <dd>Barista Professional, 10 days</dd>
                    </div>
                    <div>
                      <dt>Issued</dt>
                      <dd>14 March 2026</dd>
                    </div>
                  </dl>
                </div>
              ) : null}

              {result === "bad" ? (
                <div className={`${certStyles.resultCard} ${certStyles.resultBad}`} role="status">
                  <div className={certStyles.resultHead}>
                    <h2 className={certStyles.resultTitle}>No certificate found</h2>
                    <span className={`${certStyles.resultBadge} ${certStyles.badgeBad}`}>
                      Not matched
                    </span>
                  </div>
                  <p className={certStyles.resultBody}>
                    Check the number and try again, or{" "}
                    <a href={WHATSAPP} target="_blank" rel="noreferrer">
                      message DSCA on WhatsApp
                    </a>{" "}
                    for manual verification.
                  </p>
                </div>
              ) : null}
            </div>

            <div className={certStyles.specimenWrap}>
              <div className={certStyles.specimenCard}>
                <div className={certStyles.specimenFrame}>
                  <Image
                    src={PHOTO.cert}
                    alt="DSCA ISO 9001:2015 certificate"
                    width={440}
                    height={570}
                    className={certStyles.specimenImg}
                  />
                </div>
                <div className={certStyles.specimenFoot}>
                  <p className={certStyles.specimenCaption}>DSCA ISO 9001:2015 certificate</p>
                  <span className={certStyles.specimenId}>{SAMPLE_CERT_ID}</span>
                </div>
              </div>
            </div>
          </div>
        </header>
        <Marquee items={HOME_MARQUEE_ITEMS} />

        <section className={`${layout.g} ${certStyles.ledgerSec}`}>
          <div className={layout.in}>
            <dl className={certStyles.ledger}>
              <div className={certStyles.ledgerCell} data-cert-ledger>
                <dt className={certStyles.ledgerLabel}>Issuing academy</dt>
                <dd className={certStyles.ledgerValue}>DSCA Farmgate</dd>
              </div>
              <div className={certStyles.ledgerCell} data-cert-ledger>
                <dt className={certStyles.ledgerLabel}>Quality standard</dt>
                <dd className={certStyles.ledgerValue}>ISO 9001:2015</dd>
              </div>
              <div className={certStyles.ledgerCell} data-cert-ledger>
                <dt className={certStyles.ledgerLabel}>Lookup ID format</dt>
                <dd className={certStyles.ledgerValue}>DSCA-YYYY-XXXX</dd>
              </div>
              <div className={certStyles.ledgerCell} data-cert-ledger>
                <dt className={certStyles.ledgerLabel}>International track</dt>
                <dd className={certStyles.ledgerValue}>
                  <Link href="/sca-certification">SCA Certification →</Link>
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className={`${styles.section} ${layout.g}`}>
          <div className={`${layout.in} ${certStyles.splitGrid}`}>
            <div className={certStyles.stepsCol}>
              <div>
                <p className={styles.eyebrow}>Employer & student check</p>
                <h2 className={styles.display} style={{ marginTop: 10 }}>
                  How verification <em className="it">works</em>
                </h2>
              </div>

              <ol className={certStyles.stepsList}>
                {STEPS.map(([num, title, body]) => (
                  <li key={num} className={certStyles.stepRow} data-cert-step>
                    <span className={certStyles.stepNum}>{num}</span>
                    <div>
                      <h3 className={certStyles.stepTitle}>{title}</h3>
                      <p className={certStyles.stepBody}>{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className={certStyles.asideCol}>
              <figure className={certStyles.campusFrame}>
                <Image
                  src={PHOTO.hall}
                  alt="Students practicing espresso extraction during practical assessment at DSCA"
                  fill
                  sizes="(max-width: 900px) 100vw, 46vw"
                  className={certStyles.campusImg}
                />
                <figcaption className={certStyles.campusCaption}>
                  Assessed in person on commercial espresso machines
                </figcaption>
              </figure>

              <div className={certStyles.scaCard}>
                <p className={certStyles.scaEyebrow}>Global credential</p>
                <h2 className={certStyles.scaTitle}>
                  Looking for <em>SCA Certification?</em>
                </h2>
                <p className={certStyles.scaBody}>
                  Planning a barista career in Bangladesh or part-time café work abroad while studying?
                  See how Specialty Coffee Association training works at DSCA.
                </p>
                <div className={certStyles.scaActions}>
                  <Button href="/sca-certification" variant="dark">
                    Explore SCA Certification
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <PageCta content={PAGE_CTA_ENROLL} />
      </div>
    </PagesShell>
  );
}
