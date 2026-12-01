/**
 * @fileoverview Farmgate academy visit card and embedded Google Map on `/location`.
 * @module features/locations/components/academy-highlight
 */

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Button } from "@/components/ui/button";
import { MAP_CONTENT } from "@/features/home/lib/map-content";
import { playOnEnter } from "@/features/courses/lib/courses-motion";
import { ADDRESS, HOURS, PHONE, TEL } from "@/features/locations/lib";
import hubStyles from "@/features/locations/styles/locations-view.module.css";

/**
 * Interactive Farmgate map + deep-emerald DSCA campus card with GSAP entrance.
 *
 * @returns Academy highlight grid.
 */
export function AcademyHighlight() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let stop = () => {};
    const ctx = gsap.context(() => {
      const mapFrame = root.querySelector<HTMLElement>(`.${hubStyles.academyMapFrame}`);
      const card = root.querySelector<HTMLElement>(`.${hubStyles.academyCard}`);

      stop = playOnEnter(root, () => {
        const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        if (mapFrame) {
          tl.fromTo(
            mapFrame,
            { clipPath: "inset(8% 4% round 32px)", opacity: 0.4 },
            {
              clipPath: "inset(0% 0% round 32px)",
              opacity: 1,
              duration: 0.85,
              ease: "power4.out",
              immediateRender: false,
              clearProps: "clipPath,opacity",
            },
            0,
          );
        }
        if (card) {
          tl.fromTo(
            card,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              immediateRender: false,
              clearProps: "opacity,transform",
            },
            0.12,
          );
        }
        return tl;
      });
    }, root);

    return () => {
      stop();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className={hubStyles.academyGrid}>
      <div className={hubStyles.academyMapFrame}>
        <iframe
          src={MAP_CONTENT.embedSrc}
          title={MAP_CONTENT.embedTitle}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>

      <div className={hubStyles.academyCard}>
        <p className={hubStyles.academyEyebrow}>The academy</p>
        <h2 className={hubStyles.academyTitle}>
          Farmgate, <em className={hubStyles.academyAccent}>Dhaka</em>
        </h2>
        <p className={hubStyles.academyLead}>
          Walk in to inspect our espresso machines, meet our instructors, and plan your batch schedule in person.
        </p>

        <dl className={hubStyles.academyFacts}>
          <div className={hubStyles.academyFact}>
            <dt>Address</dt>
            <dd>
              <address style={{ fontStyle: "normal" }}>{ADDRESS}</address>
            </dd>
          </div>
          <div className={hubStyles.academyFact}>
            <dt>Open hours</dt>
            <dd>{HOURS}</dd>
          </div>
          <div className={hubStyles.academyFact}>
            <dt>Hotline</dt>
            <dd>
              <a href={TEL}>{PHONE}</a>
            </dd>
          </div>
        </dl>

        <div className={hubStyles.academyCta}>
          <Button href="/contact">Book a Campus Visit</Button>
          <Button href={MAP_CONTENT.directionsHref} variant="ghost">
            Get Directions
          </Button>
        </div>
      </div>
    </div>
  );
}
