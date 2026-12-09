/**
 * @fileoverview About team cards.
 * @module features/about/components/team-section
 */

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import pages from "@/components/page/pages.module.css";
import { ABOUT_TEAM_CONTENT } from "@/features/about/lib/team-content";
import type { PublicTrainer } from "@/features/trainers/lib/trainers-public";
import { trainerPath } from "@/libs/catalog";
import layout from "@/styles/layout.module.css";
import styles from "@/features/about/components/team-section.module.css";

export type TeamSectionProps = {
  trainers: readonly PublicTrainer[];
};

/**
 * Trainer cards for the people who teach and run DSCA.
 */
export function TeamSection({ trainers }: TeamSectionProps) {
  const content = ABOUT_TEAM_CONTENT;
  const roles: Record<string, string> = content.roles;

  return (
    <section className={`${pages.section} ${layout.g}`}>
      <div className={layout.in}>
        <p className={pages.eyebrow}>{content.eyebrow}</p>
        <h2 className={pages.display}>
          {content.titleLead} <em className="it">{content.titleAccent}</em>
        </h2>
        <p className={`${pages.sub} ${styles.lead}`}>{content.lead}</p>
        <div className={`${pages.grid} ${pages.g4}`}>
          {trainers.map((trainer) => (
            <Card
              key={trainer.key}
              href={trainerPath(trainer)}
              imageSrc={trainer.image}
              imageAlt={`${trainer.name}, ${roles[trainer.key] ?? trainer.role}`}
              imageSizes="(max-width: 800px) 100vw, 25vw"
              aspectRatio="4 / 5"
              imagePosition="center 18%"
              tag={roles[trainer.key] ?? trainer.role}
              title={trainer.name}
              excerpt={trainer.bio}
            />
          ))}
        </div>
        <div className={styles.more}>
          <Button href={content.cta.href} variant="line">{content.cta.label}</Button>
        </div>
      </div>
    </section>
  );
}
