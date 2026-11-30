/**
 * @fileoverview About facilities and location.
 * @module features/about/components/campus-section
 */

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import pages from "@/components/page/pages.module.css";
import { ABOUT_CAMPUS_CONTENT } from "@/features/about/lib/campus-content";
import layout from "@/styles/layout.module.css";
import styles from "@/features/about/components/campus-section.module.css";

/**
 * Campus photos, address, and directions.
 *
 * @returns Campus section.
 */
export function CampusSection() {
  const content = ABOUT_CAMPUS_CONTENT;

  return (
    <section className={`${pages.section} ${pages.band} ${layout.g}`}>
      <div className={layout.in}>
        <p className={pages.eyebrow}>{content.eyebrow}</p>
        <h2 className={pages.display}>
          {content.titleLead} <em className="it">{content.titleAccent}</em>
        </h2>
        <p className={`${pages.sub} ${styles.lead}`}>{content.lead}</p>
        <div className={`${pages.grid} ${pages.g3} ${styles.photos}`}>
          {content.photos.map((photo) => (
            <Card
              key={photo.label}
              imageSrc={photo.src}
              imageAlt={photo.alt}
              imageSizes="33vw"
              tag={photo.label}
            />
          ))}
        </div>
        <div className={styles.facts}>
          {content.facts.map((fact) => (
            <div key={fact.label} className={styles.fact}>
              <b>{fact.label}</b>
              <p>{"href" in fact ? <a href={fact.href}>{fact.text}</a> : fact.text}</p>
            </div>
          ))}
        </div>
        <div className={pages.actions}>
          <Button href={content.directions.href}>{content.directions.label}</Button>
          <Button href={content.tour.href} variant="ghost">{content.tour.label}</Button>
        </div>
      </div>
    </section>
  );
}
