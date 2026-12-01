/**
 * @fileoverview Trainer profile (reference `pages.trainer` + SEO detail view).
 * @module features/trainers/components/trainer-view
 */

import Image from "next/image";
import Link from "next/link";
import { FaqList } from "@/components/page/faq-list";
import { PagesShell } from "@/components/page/pages-shell";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageCta } from "@/components/ui/page-cta";
import { getTrainerDetail } from "@/features/trainers/services/trainers.service";
import { PAGE_CTA_VISIT } from "@/libs/page-cta";
import pages from "@/components/page/pages.module.css";
import layout from "@/styles/layout.module.css";
import styles from "@/features/trainers/components/trainer-view.module.css";
import {
  COURSES,
  PHOTO,
  TRAINER_IMAGE,
  TRAINERS,
  trainerPath,
  type CatalogTrainer,
} from "../lib";

/** Props for {@link TrainerView}. */
export type TrainerViewProps = { trainer: CatalogTrainer };

const STAT_TONES = [pages.mint, pages.gold, pages.forest, pages.ink] as const;
const AUDIENCE_TONES = [pages.gold, pages.mint] as const;

/**
 * Emphasizes a target substring (or the last word) with `<em className="it">`.
 */
function emphasize(text: string, target?: string) {
  if (target) {
    const idx = text.indexOf(target);
    if (idx >= 0) {
      return (
        <>
          {text.slice(0, idx)}
          <em className="it">{target}</em>
          {text.slice(idx + target.length)}
        </>
      );
    }
  }
  const index = text.lastIndexOf(" ");
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)} <em className="it">{text.slice(index + 1)}</em>
    </>
  );
}

/**
 * Trainer profile: bottom-docked portrait hero, story/stats/quote split with sticky
 * visit or courses sidebar, FAQ, and related trainers.
 *
 * @param props - Trainer record.
 * @returns Trainer page.
 */
export function TrainerView({ trainer }: TrainerViewProps) {
  const detail = getTrainerDetail(trainer.slug);
  const first = trainer.n.split(" ")[0];
  const others = TRAINERS.filter((item) => item.id !== trainer.id);

  const crumbs = detail
    ? detail.hero.crumbs.map((item) =>
        item.href ? { label: item.label, href: item.href } : { label: item.label },
      )
    : [
        { label: "Home", href: "/" },
        { label: "Trainers", href: "/trainers" },
        { label: trainer.n },
      ];

  const heroTitle = detail
    ? emphasize(detail.hero.title, detail.hero.accent)
    : emphasize(trainer.n);

  const storyMedia = detail?.quote?.image ?? detail?.media;

  return (
    <PagesShell>
      <header className={`ph0 g photo h-forest ${styles.hero}`}>
        <Image
          src={PHOTO.staff}
          alt=""
          fill
          priority
          sizes="100vw"
          className="hbg"
        />
        <div className="in">
          <Breadcrumb items={crumbs} />
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <span className={`${pages.tag} ${styles.roleTag} ${pages.tagInk}`}>
                {detail ? detail.hero.role : trainer.r}
              </span>
              <h1
                data-hero
                className={
                  detail
                    ? styles.heroTitle
                    : `${styles.heroTitle} ${styles.heroTitleShort}`
                }
              >
                {heroTitle}
              </h1>
              {detail ? <p className="sub">{detail.hero.sub}</p> : null}
              <div className={pages.actions}>
                <Button
                  href={detail ? detail.hero.cta.href : "/contact"}
                  variant="dark"
                >
                  {detail ? detail.hero.cta.label : `Train with ${first}`}
                </Button>
              </div>
            </div>
            <div className={styles.portrait}>
              <Image
                src={TRAINER_IMAGE[trainer.id] ?? ""}
                alt={`${trainer.n}, ${detail ? detail.hero.role : trainer.r}`}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 40vw"
                className={styles.portraitImg}
              />
            </div>
          </div>
        </div>
      </header>

      <section className={`${pages.section} ${layout.g}`}>
        <div className={`${layout.in} ${pages.split}`}>
          {detail ? (
            <div className={styles.story}>
              <div className={pages.prose}>
                <h2 style={{ marginTop: 0 }}>{detail.intro.title}</h2>
                {detail.intro.parts.map((paragraph, pIdx) => (
                  <p key={pIdx}>
                    {paragraph.map((segment, sIdx) =>
                      segment.href ? (
                        <Link key={sIdx} href={segment.href}>
                          {segment.text}
                        </Link>
                      ) : (
                        <span key={sIdx}>{segment.text}</span>
                      ),
                    )}
                  </p>
                ))}
              </div>

              {detail.stats?.length ? (
                <div className={styles.statsGrid}>
                  {detail.stats.map((stat, index) => (
                    <div
                      key={stat.label}
                      className={`${styles.statCard} ${STAT_TONES[index % STAT_TONES.length]}`}
                    >
                      <b className={styles.statValue}>{stat.value}</b>
                      <span className={styles.statLabel}>{stat.label}</span>
                    </div>
                  ))}
                </div>
              ) : null}

              {detail.teaches ? (
                <div className={styles.subBlock}>
                  <h2 className={styles.subTitle}>{detail.teaches.title}</h2>
                  <div className={styles.teachList}>
                    {detail.teaches.items.map((item, index) => (
                      <div key={item.title} className={styles.teachCard}>
                        <span className={styles.teachNum}>0{index + 1}</span>
                        <div>
                          <h3>{item.title}</h3>
                          <p>{item.body}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {detail.audience ? (
                <div className={styles.subBlock}>
                  <h2 className={styles.subTitle}>{detail.audience.title}</h2>
                  {detail.audience.lead ? (
                    <p className={styles.subLead}>{detail.audience.lead}</p>
                  ) : null}
                  <div className={styles.audienceGrid}>
                    {detail.audience.items.map((item, index) => (
                      <div
                        key={item}
                        className={`${styles.audienceCard} ${AUDIENCE_TONES[index % AUDIENCE_TONES.length]}`}
                      >
                        <span className={styles.audienceNum}>0{index + 1}</span>
                        <p>{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {detail.quote ? (
                <blockquote className={styles.quoteCard}>
                  <div className={styles.quoteBody}>
                    {detail.quote.paragraphs.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                  <footer className={styles.quoteFoot}>
                    <b>{detail.quote.author}</b>
                    <span>{detail.quote.role}</span>
                  </footer>
                </blockquote>
              ) : null}

              {storyMedia ? (
                <figure className={styles.mediaFigure}>
                  <div className={styles.mediaWrap}>
                    <Image
                      src={storyMedia.src}
                      alt={storyMedia.alt}
                      fill
                      sizes="(max-width: 900px) 100vw, 60vw"
                      className={styles.mediaImg}
                    />
                  </div>
                  {storyMedia.caption ? (
                    <figcaption className={styles.mediaCaption}>
                      {storyMedia.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ) : null}
            </div>
          ) : (
            <div className={pages.prose}>
              <h2 style={{ marginTop: 0 }}>About {first}</h2>
              <p>{trainer.b}</p>
              <p>
                Google reviewers describe the DSCA trainers as knowledgeable,
                friendly, patient and supportive.
              </p>
              <h2>Teaching focus</h2>
              <ul>
                {trainer.f.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <aside className={pages.aside}>
            {detail ? (
              <>
                <div className={styles.visitCard}>
                  <h2 className={styles.visitTitle}>
                    {emphasize(detail.visit.title)}
                  </h2>
                  <p className={styles.visitBody}>{detail.visit.body}</p>
                  <dl className={styles.visitFacts}>
                    <div>
                      <dt>{detail.visit.addressLabel}</dt>
                      <dd>{detail.visit.address}</dd>
                    </div>
                    <div>
                      <dt>{detail.visit.hoursLabel}</dt>
                      <dd>{detail.visit.hours}</dd>
                    </div>
                    <div>
                      <dt>{detail.visit.phoneLabel}</dt>
                      <dd>
                        <a href={detail.visit.phoneHref}>
                          {detail.visit.phone}
                        </a>
                      </dd>
                    </div>
                  </dl>
                  <Button href={detail.visit.cta.href}>
                    {detail.visit.cta.label}
                  </Button>
                </div>

                <div className={`${pages.panel} ${styles.linksPanel}`}>
                  <p className={pages.eyebrow}>Explore DSCA</p>
                  {detail.visit.links.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={styles.panelLink}
                    >
                      <span>{item.label}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  ))}
                </div>
              </>
            ) : (
              <div className={pages.panel}>
                <p className={pages.eyebrow}>Courses</p>
                {COURSES.slice(0, 4).map((course) => (
                  <Link
                    key={course.id}
                    href={
                      course.id === "intermediate"
                        ? "/courses/barista-intermediate"
                        : "/courses"
                    }
                    className={pages.courseLink}
                  >
                    {course.n}
                    <small>
                      {course.d} · {course.p}
                    </small>
                  </Link>
                ))}
              </div>
            )}
          </aside>
        </div>
      </section>

      {detail ? (
        <section
          className={`${pages.section} ${styles.faqSection} ${layout.g}`}
          aria-labelledby="trainer-profile-faq"
        >
          <div className={`${layout.in} ${pages.grid} ${pages.g2} ${styles.faqSplit}`}>
            <div className={styles.faqHead}>
              <h2 id="trainer-profile-faq" className={pages.display}>
                {emphasize(detail.faq.title)}
              </h2>
            </div>
            <FaqList items={detail.faq.items} tone="light" />
          </div>
        </section>
      ) : null}

      <section className={`${pages.section} ${pages.band} ${layout.g}`}>
        <div className={layout.in}>
          <div className={styles.relatedHead}>
            <h2 className={pages.display}>
              {detail ? (
                emphasize(detail.related.title)
              ) : (
                <>
                  More from the <em className="it">team</em>
                </>
              )}
            </h2>
            {detail ? (
              <Button href={detail.related.cta.href} variant="ghost">
                {detail.related.cta.label}
              </Button>
            ) : null}
          </div>
          <div className={`${pages.grid} ${pages.g3}`}>
            {others.map((item) => (
              <Card
                key={item.id}
                href={trainerPath(item)}
                imageSrc={TRAINER_IMAGE[item.id]}
                imageAlt={`${item.n}, ${detail?.related.roles[item.id] ?? item.r}`}
                imageSizes="(max-width: 900px) 100vw, 33vw"
                aspectRatio="4 / 5"
                imagePosition="center 18%"
                title={item.n}
                excerpt={detail?.related.roles[item.id] ?? item.r}
              />
            ))}
          </div>
        </div>
      </section>
      <PageCta content={PAGE_CTA_VISIT} />
    </PagesShell>
  );
}
