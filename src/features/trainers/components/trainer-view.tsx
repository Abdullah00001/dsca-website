/**
 * @fileoverview Trainer profile (reference `pages.trainer`).
 */

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageCta } from "@/components/ui/page-cta";
import { PAGE_CTA_VISIT } from "@/libs/page-cta";
import { PageHero } from "@/components/page/page-hero";
import { PagesShell } from "@/components/page/pages-shell";
import styles from "@/components/page/pages.module.css";
import {
  PHOTO,
  TRAINER_IMAGE,
  TRAINERS,
  trainerPath,
  type CatalogTrainer,
} from "../lib";
import layout from "@/styles/layout.module.css";

/**
 * Props for {@link TrainerView}.
 */
export type TrainerViewProps = { trainer: CatalogTrainer };

/**
 * Last-name accent, matching `t.n.replace(/ (\S+)$/, ...)`.
 *
 * @param name - Full name.
 * @returns Name with the last word emphasised.
 */
function accentLast(name: string) {
  const index = name.lastIndexOf(" ");
  if (index < 0) return name;
  return (
    <>
      {name.slice(0, index)} <em className="it">{name.slice(index + 1)}</em>
    </>
  );
}

/**
 * Trainer profile, focus list, and the rest of the team.
 *
 * @param props - Trainer record.
 * @returns Trainer page.
 */
export function TrainerView({ trainer }: TrainerViewProps) {
  const first = trainer.n.split(" ")[0];
  const others = TRAINERS.filter((item) => item.id !== trainer.id);

  return (
    <PagesShell>
      <PageHero
        photo={PHOTO.staff}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Trainers", href: "/trainer" },
          { label: trainer.n },
        ]}
        title={accentLast(trainer.n)}
        extra={
          <div className={styles.actions}>
            <span className={`${styles.tag} ${styles.tagInk}`}>{trainer.r}</span>
            <Button href="/contact" variant="dark">
              Train with {first}
            </Button>
          </div>
        }
      />
      <section className={`${styles.section} ${layout.g}`}>
        <div className={`${layout.in} ${styles.prose}`}>
          <h2 style={{ marginTop: 0 }}>About {first}</h2>
          <p>{trainer.b}</p>
          <p>Google reviewers describe the DSCA trainers as knowledgeable, friendly, patient and supportive.</p>
          <h2>Teaching focus</h2>
          <ul>
            {trainer.f.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
      <section className={`${styles.section} ${styles.band} ${layout.g}`}>
        <div className={layout.in}>
          <h2 className={styles.display} style={{ marginBottom: 40 }}>
            More from the <em className="it">team</em>
          </h2>
          <div className={`${styles.grid} ${styles.g3}`}>
            {others.map((item) => (
              <Card
                key={item.id}
                href={trainerPath(item)}
                imageSrc={TRAINER_IMAGE[item.id]}
                imageAlt=""
                imageSizes="(max-width: 900px) 100vw, 33vw"
                aspectRatio="4 / 5"
                imagePosition="center 18%"
                tag={`Portrait · ${item.n}`}
                title={item.n}
                excerpt={item.r}
              />
            ))}
          </div>
        </div>
      </section>
      <PageCta content={PAGE_CTA_VISIT} />
    </PagesShell>
  );
}
