/**
 * @fileoverview Visit the academy before enrolling.
 * @module features/trainers/components/visit-section
 */

import Image from "next/image";
import { Button } from "@/components/ui/button";
import pages from "@/components/page/pages.module.css";
import { TRAINER_PILLAR } from "@/features/trainers/lib/pillar-content";
import { PHOTO } from "@/libs/catalog";
import layout from "@/styles/layout.module.css";
import styles from "@/features/trainers/components/visit-section.module.css";

/**
 * Two-column campus photo + dark forest visit card with address, hours, and phone.
 *
 * @returns Visit section.
 */
export function VisitSection() {
  const content = TRAINER_PILLAR.visit;
  const split = content.title.lastIndexOf(" ");

  return (
    <section className={`${pages.section} ${layout.g}`} aria-labelledby="trainer-visit">
      <div className={`${layout.in} ${pages.grid} ${pages.g2} ${styles.grid}`}>
        <div className={styles.photoCard}>
          <Image
            src={PHOTO.int1}
            alt="Inside Dhaka Specialty Coffee Academy on Indira Road, Farmgate"
            fill
            sizes="(max-width: 900px) 100vw, 50vw"
            className={styles.photoImg}
          />
        </div>
        <div className={styles.visitCard}>
          <div>
            <h2 id="trainer-visit" className={`${pages.display} ${styles.title}`}>
              {split > 0 ? (
                <>
                  {content.title.slice(0, split)}{" "}
                  <em className="it">{content.title.slice(split + 1)}</em>
                </>
              ) : (
                content.title
              )}
            </h2>
            <p className={`${pages.sub} ${styles.lead}`}>{content.body}</p>
          </div>
          <dl className={styles.facts}>
            <div>
              <dt>{content.addressLabel}</dt>
              <dd>{content.address}</dd>
            </div>
            <div>
              <dt>{content.hoursLabel}</dt>
              <dd>{content.hours}</dd>
            </div>
            <div>
              <dt>{content.phoneLabel}</dt>
              <dd>
                <a className={styles.phone} href={content.phoneHref}>
                  {content.phone}
                </a>
              </dd>
            </div>
          </dl>
          <div className={styles.cta}>
            <Button href={content.cta.href}>{content.cta.label}</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
