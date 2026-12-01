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

const SAMPLE_CERT_ID = "1001";

type VerifiedCertificate = {
  roll: string;
  studentName: string;
  courseName: string;
  issueDate: string;
  certificatePdf: string;
};

function formatIssueDate(raw: string): string {
  const clean = raw.trim();
  if (!clean) return "Verified Active";
  const parsed = new Date(`${clean}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return clean;
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function toDownloadUrl(rawUrl: string): string {
  const clean = rawUrl.trim();
  const driveMatch = clean.match(/https:\/\/drive\.google\.com\/file\/d\/([^/]+)/i);
  if (driveMatch?.[1]) {
    return `https://drive.google.com/uc?export=download&id=${driveMatch[1]}`;
  }
  return clean;
}

function toPreviewUrl(rawUrl: string): string {
  const clean = rawUrl.trim();
  const driveMatch = clean.match(/https:\/\/drive\.google\.com\/file\/d\/([^/]+)/i);
  if (driveMatch?.[1]) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  }
  return clean.includes("#")
    ? clean
    : `${clean}#toolbar=0&navpanes=0&view=FitH`;
}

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

export type CertificateViewProps = {
  initialCode?: string;
  initialResult?:
    | { status: "ok"; certificate: VerifiedCertificate }
    | { status: "bad" }
    | null;
};

/**
 * Certificate verification page with GSAP reveals and SCA certification cross-link.
 */
export function CertificateView({
  initialCode = "",
  initialResult = null,
}: CertificateViewProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [certInput, setCertInput] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [copiedRoll, setCopiedRoll] = useState<string | null>(null);
  const [result, setResult] = useState<
    | { status: "ok"; certificate: VerifiedCertificate }
    | { status: "bad" }
    | { status: "error"; message: string }
    | null
  >(initialResult);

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

  const verifyValue = async (raw: string) => {
    const clean = raw.trim();
    if (!clean) {
      setResult({ status: "error", message: "Please enter a certificate roll or ID." });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `/api/certificates/verify?code=${encodeURIComponent(clean)}`,
        { cache: "no-store" },
      );
      if (response.status === 404) {
        setResult({ status: "bad" });
        return;
      }
      const data = (await response.json()) as {
        found?: boolean;
        certificate?: VerifiedCertificate;
        error?: string;
      };
      if (!response.ok || !data.found || !data.certificate) {
        setResult({
          status: "error",
          message: data.error || "Unable to verify right now. Please try again.",
        });
        return;
      }
      setResult({ status: "ok", certificate: data.certificate });
    } catch {
      setResult({
        status: "error",
        message: "Connection interrupted while verifying. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void verifyValue(certInput);
  };

  const handleTrySample = () => {
    setCertInput(SAMPLE_CERT_ID);
    void verifyValue(SAMPLE_CERT_ID);
  };

  const handleCopyVerifyLink = async (roll: string) => {
    const shareUrl = `${window.location.origin}/certificate?code=${encodeURIComponent(roll)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedRoll(roll);
      setTimeout(() => {
        setCopiedRoll((prev) => (prev === roll ? null : prev));
      }, 2200);
    } catch {
      // Clipboard unavailable in insecure context
    }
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
                <button className={btn.btn} type="submit" disabled={loading}>
                  <span>{loading ? "Verifying" : "Verify"}</span>
                  <i className={btn.icon}>→</i>
                </button>
              </form>

              <div className={certStyles.sampleRow} data-cert-hero>
                <span>Test lookup with sample roll:</span>
                <button
                  type="button"
                  onClick={handleTrySample}
                  className={certStyles.sampleBtn}
                >
                  {SAMPLE_CERT_ID}
                </button>
              </div>

              {result?.status === "ok" ? (
                <div className={`${certStyles.resultCard} ${certStyles.resultOk}`} role="status">
                  <div className={certStyles.credentialBand}>
                    <div className={certStyles.credentialSeal}>
                      <span className={certStyles.sealIcon} aria-hidden="true">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                          <path d="m9 12 2 2 4-4" />
                        </svg>
                      </span>
                      <p className={certStyles.sealLabel}>DSCA Official Credential</p>
                    </div>
                    <span className={certStyles.authPill}>
                      <span className={certStyles.authDot} aria-hidden="true" />
                      Authentic · Verified
                    </span>
                  </div>

                  <div className={certStyles.credentialBody}>
                    <div className={certStyles.recipientRow}>
                      <p className={certStyles.recipientKicker}>Awarded To</p>
                      <span className={certStyles.rollChip}>
                        Roll #{result.certificate.roll}
                      </span>
                    </div>

                    <h2 className={certStyles.recipientName}>
                      {result.certificate.studentName}
                    </h2>

                    <div className={certStyles.coursePill}>
                      <span className={certStyles.coursePillTag}>Program</span>
                      <span>{result.certificate.courseName}</span>
                    </div>

                    <dl className={certStyles.credentialMeta}>
                      <div>
                        <dt>Issued By</dt>
                        <dd>DSCA Farmgate</dd>
                      </div>
                      <div>
                        <dt>Issue Status</dt>
                        <dd>{formatIssueDate(result.certificate.issueDate)}</dd>
                      </div>
                      <div>
                        <dt>Standard</dt>
                        <dd>ISO 9001:2015</dd>
                      </div>
                    </dl>

                    <div className={certStyles.credentialActions}>
                      {result.certificate.certificatePdf ? (
                        <>
                          <a
                            href={toDownloadUrl(result.certificate.certificatePdf)}
                            target="_blank"
                            rel="noreferrer"
                            download={`DSCA-Certificate-${result.certificate.roll}.pdf`}
                            data-magnetic="btn"
                            className={btn.btn}
                          >
                            <span>Download Certificate</span>
                            <i className={btn.icon}>↓</i>
                          </a>
                          <button
                            type="button"
                            className={certStyles.copyBtn}
                            onClick={() => void handleCopyVerifyLink(result.certificate.roll)}
                          >
                            {copiedRoll === result.certificate.roll
                              ? "Link Copied ✓"
                              : "Copy Verify Link"}
                          </button>
                        </>
                      ) : (
                        <div className={certStyles.pendingCard}>
                          <p className={certStyles.pendingTitle}>
                            Digital certificate not ready yet
                          </p>
                          <p className={certStyles.pendingNotice}>
                            This graduate record is verified in our registry, while the downloadable PDF is still being prepared. Please contact us to receive your copy.
                          </p>
                          <div className={certStyles.pendingLinks}>
                            <Link href="/contact" className={certStyles.pendingActionLink}>
                              Contact Us →
                            </Link>
                            <a
                              href={WHATSAPP}
                              target="_blank"
                              rel="noreferrer"
                              className={certStyles.pendingActionLink}
                            >
                              WhatsApp DSCA ↗
                            </a>
                            <button
                              type="button"
                              className={certStyles.copyBtn}
                              style={{ minHeight: 34, padding: "0 14px", fontSize: 11 }}
                              onClick={() => void handleCopyVerifyLink(result.certificate.roll)}
                            >
                              {copiedRoll === result.certificate.roll
                                ? "Link Copied ✓"
                                : "Copy Verify Link"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : null}

              {result?.status === "bad" ? (
                <div className={`${certStyles.resultCard} ${certStyles.resultBad}`} role="status">
                  <div className={certStyles.resultHead}>
                    <h2 className={certStyles.resultTitle}>No certificate found</h2>
                    <span className={`${certStyles.resultBadge} ${certStyles.badgeBad}`}>
                      Not matched
                    </span>
                  </div>
                  <p className={certStyles.resultBody}>
                    Check the certificate number and try again, or{" "}
                    <a href={WHATSAPP} target="_blank" rel="noreferrer">
                      message DSCA on WhatsApp
                    </a>{" "}
                    for manual verification.
                  </p>
                </div>
              ) : null}

              {result?.status === "error" ? (
                <div className={`${certStyles.resultCard} ${certStyles.resultBad}`} role="status">
                  <div className={certStyles.resultHead}>
                    <h2 className={certStyles.resultTitle}>Verification notice</h2>
                    <span className={`${certStyles.resultBadge} ${certStyles.badgeBad}`}>
                      Retry
                    </span>
                  </div>
                  <p className={certStyles.resultBody}>{result.message}</p>
                </div>
              ) : null}
            </div>

            <div className={certStyles.specimenWrap}>
              {(() => {
                const verifiedPdf =
                  result?.status === "ok" ? result.certificate.certificatePdf : "";
                return (
                  <div
                    className={`${certStyles.specimenCard} ${
                      verifiedPdf ? certStyles.specimenCardPreview : ""
                    }`.trim()}
                  >
                    <div
                      className={`${certStyles.specimenFrame} ${
                        verifiedPdf ? certStyles.specimenFramePreview : ""
                      }`.trim()}
                    >
                      {verifiedPdf ? (
                        <iframe
                          key={verifiedPdf}
                          src={toPreviewUrl(verifiedPdf)}
                          title={`Certificate PDF preview for ${result?.status === "ok" ? result.certificate.studentName : "DSCA graduate"}`}
                          className={certStyles.specimenIframe}
                          loading="lazy"
                        />
                      ) : (
                        <Image
                          src={PHOTO.cert}
                          alt="DSCA ISO 9001:2015 certificate"
                          width={440}
                          height={570}
                          className={certStyles.specimenImg}
                        />
                      )}
                    </div>
                    <div className={certStyles.specimenFoot}>
                      <p className={certStyles.specimenCaption}>
                        {result?.status === "ok"
                          ? `Holder · ${result.certificate.studentName}`
                          : "DSCA ISO 9001:2015 certificate"}
                      </p>
                      <div className={certStyles.specimenFootMeta}>
                        <span className={certStyles.specimenId}>
                          {result?.status === "ok"
                            ? `Roll #${result.certificate.roll}`
                            : `Roll #${SAMPLE_CERT_ID}`}
                        </span>
                        {verifiedPdf ? (
                          <a
                            href={verifiedPdf}
                            target="_blank"
                            rel="noreferrer"
                            className={certStyles.specimenOpen}
                          >
                            Open ↗
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })()}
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
                <dd className={certStyles.ledgerValue}>Roll No. (e.g. 1001)</dd>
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
                  <Button href="/sca-certification">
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
