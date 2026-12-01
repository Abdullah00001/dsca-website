/**
 * @fileoverview Trainer roster on the pillar.
 * @module features/trainers/components/roster-section
 */

import { Card } from "@/components/ui/card";
import pages from "@/components/page/pages.module.css";
import { TRAINER_PILLAR } from "@/features/trainers/lib/pillar-content";
import { TRAINER_IMAGE, TRAINERS, trainerPath } from "@/libs/catalog";
import layout from "@/styles/layout.module.css";
import styles from "@/features/trainers/components/roster-section.module.css";

const ROLE_TONE = [
  pages.tagGold,
  pages.tagMint,
  pages.tagPeach,
  pages.tagGold,
] as const;

/**
 * Four portrait cards. Bios stay the pillar paragraphs.
 *
 * @returns Roster section.
 */
export function RosterSection() {
  const content = TRAINER_PILLAR.roster;

  return (
    <section className={`${pages.section} ${layout.g}`} aria-labelledby="trainer-roster">
      <div className={layout.in}>
        <h2 id="trainer-roster" className={pages.display}>
          {content.title}
        </h2>
        <div className={`${pages.grid} ${pages.g2} ${styles.grid}`}>
          {content.people.map((person, index) => {
            const trainer = TRAINERS.find((item) => item.id === person.id);
            if (!trainer) {
              return null;
            }
            return (
              <Card
                key={person.id}
                href={trainerPath(trainer)}
                imageSrc={TRAINER_IMAGE[person.id] ?? ""}
                imageAlt={`${trainer.n}, ${person.role}`}
                imageSizes="(max-width: 900px) 100vw, 50vw"
                aspectRatio="4 / 4.2"
                imagePosition="center 18%"
                title={trainer.n}
                excerpt={person.bio}
                footer={
                  <div className={styles.foot}>
                    <span className={`${pages.tag} ${ROLE_TONE[index]}`}>
                      {person.role}
                    </span>
                    <b className={pages.more}>{person.cta}</b>
                  </div>
                }
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
