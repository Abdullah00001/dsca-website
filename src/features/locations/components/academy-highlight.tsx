/**
 * @fileoverview Farmgate academy highlight band on the locations hub.
 * @module features/locations/components/academy-highlight
 */

"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { Button } from "@/components/ui/button";
import { playOnEnter } from "@/features/courses/lib/courses-motion";
import { ADDRESS, HOURS, PHOTO } from "@/features/locations/lib";
import hubStyles from "@/features/locations/styles/locations-view.module.css";

const GMAP =
  "https://www.google.com/maps/search/?api=1&query=Dhaka+Specialty+Coffee+Academy+Farmgate";

/**
 * Asymmetric photo + warm gold Farmgate card with GSAP entrance.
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
      const photo = root.querySelector<HTMLElement>(`.${hubStyles.academyPhoto}`);
      const img = photo?.querySelector("img");
      const card = root.querySelector<HTMLElement>(`.${hubStyles.academyCard}`);

      stop = playOnEnter(root, () => {
        const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
        if (photo) {
          tl.fromTo(
            photo,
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
        if (img) {
          tl.fromTo(
            img,
            { scale: 1.09 },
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
      <div className={hubStyles.academyPhoto}>
        <Image
          src={PHOTO.int1}
          alt="Dhaka Specialty Coffee Academy campus on Indira Road, Farmgate"
          fill
          sizes="(max-width: 900px) 100vw, 55vw"
          className={hubStyles.academyImg}
        />
      </div>
      <div className={hubStyles.academyCard}>
        <p className={hubStyles.academyEyebrow}>The academy</p>
        <h2 className={hubStyles.academyTitle}>
          Farmgate, <em className={hubStyles.academyAccent}>Dhaka</em>
        </h2>
        <p className={hubStyles.academyBody}>
          {ADDRESS}
          <br />
          Open {HOURS}
        </p>
        <div className={hubStyles.academyCta}>
          <Button href={GMAP} variant="dark">
            Google Maps
          </Button>
        </div>
      </div>
    </div>
  );
}

