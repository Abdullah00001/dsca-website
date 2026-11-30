/**
 * @fileoverview About ISO certification band.
 * @module features/about/components/iso-section
 */

import Image from "next/image";
import pages from "@/components/page/pages.module.css";
import { ABOUT_ISO_CONTENT } from "@/features/about/lib/iso-content";
import { ISO_CONTENT } from "@/features/home/lib/iso-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/about/components/iso-section.module.css";

/**
 * Forest band with the home certificate, tilted.
 *
 * @returns ISO section.
 */
export function IsoSection() {
  const content = ABOUT_ISO_CONTENT;

  return (
    <section className={`${pages.section} ${pages.band} ${layout.g}`}>
      <div className={`${layout.in} ${pages.grid} ${pages.g2} ${styles.split}`}>
        <div>
          <p className={pages.eyebrow}>{content.eyebrow}</p>
          <h2 className={pages.display}>
            {content.titleLead} <em className="it">{content.titleAccent}</em>
          </h2>
          <p className={pages.sub}>{content.body}</p>
        </div>
        <figure className={styles.badge}>
          <div className={styles.badgeCard}>
            <Image
              src={ISO_CONTENT.certImage.src}
              alt={ISO_CONTENT.certImage.alt}
              width={500}
              height={647}
              className={styles.certImg}
              sizes="(max-width: 900px) 90vw, 380px"
            />
          </div>
        </figure>
      </div>
    </section>
  );
}
