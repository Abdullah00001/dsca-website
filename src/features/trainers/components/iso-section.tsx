/**
 * @fileoverview Why the ISO certification matters to a student.
 * @module features/trainers/components/iso-section
 */

import Image from "next/image";
import pages from "@/components/page/pages.module.css";
import { TRAINER_PILLAR } from "@/features/trainers/lib/pillar-content";
import { PHOTO } from "@/libs/catalog";
import layout from "@/styles/layout.module.css";
import styles from "@/features/trainers/components/iso-section.module.css";

/**
 * Forest band splitting the ISO explanation alongside the tilted certificate frame.
 *
 * @returns ISO section.
 */
export function IsoSection() {
  const content = TRAINER_PILLAR.iso;
  const split = content.title.lastIndexOf(" ");

  return (
    <section
      className={`${pages.section} ${pages.band} ${layout.g}`}
      aria-labelledby="trainer-iso"
    >
      <div className={`${layout.in} ${pages.grid} ${pages.g2} ${styles.split}`}>
        <div>
          <h2 id="trainer-iso" className={pages.display}>
            {split > 0 ? (
              <>
                {content.title.slice(0, split)}{" "}
                <em className="it">{content.title.slice(split + 1)}</em>
              </>
            ) : (
              content.title
            )}
          </h2>
          <p className={pages.sub}>{content.body}</p>
        </div>
        <figure className={styles.frameWrap}>
          <div className={styles.paper}>
            <Image
              src={PHOTO.cert}
              alt="DSCA ISO 9001:2015 certificate"
              width={440}
              height={570}
              sizes="(max-width: 900px) 90vw, 400px"
              className={styles.certImg}
            />
          </div>
        </figure>
      </div>
    </section>
  );
}
