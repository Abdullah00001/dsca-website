/**
 * @fileoverview Trainers pillar hero.
 * @module features/trainers/components/hero-section
 */

import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/page/page-hero";
import { TRAINER_PILLAR } from "@/features/trainers/lib/pillar-content";
import { PHOTO } from "@/libs/catalog";
import pages from "@/components/page/pages.module.css";
import styles from "@/features/trainers/components/hero-section.module.css";

/**
 * Photo hero, visit and course actions, and the plain-text trust line.
 *
 * @returns Hero landmark.
 */
export function HeroSection() {
  const content = TRAINER_PILLAR.hero;

  return (
    <PageHero
      photo={PHOTO.staff2}
      photoAlt="DSCA trainers on the academy floor in Farmgate"
      crumbs={[{ label: "Home", href: "/" }, { label: content.crumb }]}
      title={
        <>
          {content.titleBefore} <em className="it">{content.titleAccent}</em>{" "}
          {content.titleAfter}
        </>
      }
      sub={content.sub}
      extra={
        <>
          <div className={pages.actions}>
            <Button href={content.primary.href}>{content.primary.label}</Button>
            <Button href={content.secondary.href} variant="ghost">
              {content.secondary.label}
            </Button>
          </div>
          <ul className={styles.trust}>
            {content.trust.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      }
    />
  );
}
