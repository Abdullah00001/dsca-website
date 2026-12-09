/**
 * @fileoverview Fixed site announcement strip above the primary header.
 * @module features/announcement/components/announcement-bar
 */

"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import type { PublicAnnouncement } from "@/features/announcement/lib/announcement-public-types";
import styles from "@/features/announcement/components/announcement-bar.module.css";

const OFFSET_VAR = "--dsca-announce-offset";

export type AnnouncementBarProps = {
  announcement: PublicAnnouncement;
};

function clearOffset(): void {
  document.documentElement.style.removeProperty(OFFSET_VAR);
}

/**
 * Forest announcement strip (not dismissible). Sets `--dsca-announce-offset`
 * so the header sits below.
 */
export function AnnouncementBar({ announcement }: AnnouncementBarProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const visible =
    announcement.enabled && Boolean(announcement.message.trim());

  useLayoutEffect(() => {
    if (!visible) {
      clearOffset();
      return;
    }

    const node = rootRef.current;
    if (!node) return;

    const sync = () => {
      const height = Math.ceil(node.getBoundingClientRect().height);
      document.documentElement.style.setProperty(OFFSET_VAR, `${height}px`);
    };

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(node);
    window.addEventListener("resize", sync);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", sync);
      clearOffset();
    };
  }, [visible, announcement.message, announcement.linkLabel]);

  if (!visible) return null;

  const showLink = Boolean(announcement.linkHref && announcement.linkLabel);

  return (
    <div
      ref={rootRef}
      className={styles.bar}
      role="region"
      aria-label="Site announcement"
    >
      <div className={styles.inner}>
        <p className={styles.message}>{announcement.message}</p>
        {showLink ? (
          <Link className={styles.link} href={announcement.linkHref}>
            {announcement.linkLabel}
            <span aria-hidden="true">→</span>
          </Link>
        ) : null}
      </div>
    </div>
  );
}
