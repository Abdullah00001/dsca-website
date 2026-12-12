/**
 * @fileoverview Image-only promo modal for the public site.
 * @module features/offer/components/offer-popup
 */

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { PublicOffer } from "@/features/offer/lib/offer-public-types";
import styles from "@/features/offer/components/offer-popup.module.css";

const STORAGE_KEY = "dsca-offer-dismissed";
/** Floor so the modal cannot become Lighthouse LCP on Slow 4G. */
const MIN_OPEN_DELAY_MS = 5000;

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
 * Opens after first scroll or after ≥5s (whichever comes first).
 */
export function OfferPopup({ offer }: OfferPopupProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!offer.enabled || !offer.imageUrl.trim()) return;
    if (readDismissed() === offer.version) return;

    let opened = false;
    const openOnce = () => {
      if (opened) return;
      opened = true;
      setOpen(true);
    };

    const delay = Math.max(MIN_OPEN_DELAY_MS, Math.max(0, offer.delayMs));
    const timer = window.setTimeout(openOnce, delay);

    function onScroll() {
      openOnce();
    }

    window.addEventListener("scroll", onScroll, { passive: true, once: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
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
    <Image
      src={offer.imageUrl}
      alt="Offer"
      width={1040}
      height={1300}
      className={styles.image}
      sizes="(max-width: 560px) 92vw, 520px"
      fetchPriority="low"
      priority={false}
      // Unknown creative aspect; CSS keeps layout fluid.
      style={{ width: "100%", height: "auto" }}
    />
  )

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
