/**
 * @fileoverview Image-only promo modal for the public site.
 * @module features/offer/components/offer-popup
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { PublicOffer } from "@/features/offer/lib/offer-public-types";
import styles from "@/features/offer/components/offer-popup.module.css";

const STORAGE_KEY = "dsca-offer-dismissed";

export type OfferPopupProps = {
  offer: PublicOffer;
};

function readDismissed(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeDismissed(version: string): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, version);
  } catch {
    // ignore
  }
}

/**
 * Session-once offer dialog: creative image + close control.
 */
export function OfferPopup({ offer }: OfferPopupProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!offer.enabled || !offer.imageUrl.trim()) return;
    if (readDismissed() === offer.version) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const delay = reduceMotion ? 0 : Math.max(0, offer.delayMs);

    const timer = window.setTimeout(() => setOpen(true), delay);
    return () => window.clearTimeout(timer);
  }, [offer]);

  useEffect(() => {
    if (!open) return;

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        dismiss();
      }
    }

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dismiss closes via version
  }, [open]);

  function dismiss() {
    writeDismissed(offer.version);
    setOpen(false);
  }

  if (!open) return null;

  const media = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={offer.imageUrl}
      alt="Offer"
      className={styles.image}
      decoding="async"
    />
  );

  return (
    <div className={styles.overlay} role="presentation" onClick={dismiss}>
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label="Offer"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className={styles.close}
          aria-label="Close offer"
          onClick={dismiss}
        >
          ×
        </button>

        {offer.linkHref ? (
          <Link
            className={styles.frame}
            href={offer.linkHref}
            onClick={dismiss}
          >
            {media}
          </Link>
        ) : (
          <div className={styles.frame}>{media}</div>
        )}
      </div>
    </div>
  );
}
