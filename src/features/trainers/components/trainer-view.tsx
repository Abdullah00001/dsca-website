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
import { BlogMarkdown } from "@/features/blog/components/blog-markdown";
import type { PublicTrainer } from "@/features/trainers/lib/trainers-public";
import { PAGE_CTA_VISIT } from "@/libs/page-cta";
import pages from "@/components/page/pages.module.css";
import layout from "@/styles/layout.module.css";
import styles from "@/features/trainers/components/trainer-view.module.css";
import { COURSES, PHOTO, trainerPath } from "../lib";

/** Props for {@link TrainerView}. */
export type TrainerViewProps = {
  trainer: PublicTrainer;
  relatedTrainers?: readonly PublicTrainer[];
};

/**
 * Emphasizes `target` when it appears in `text`.
 * Without a target, italicizes the last word (section headings).
 * If a target is given but missing, leave the title plain — do not invent emphasis.
 */
function emphasize(text: string, target?: string) {
  if (target?.trim()) {
    const idx = text.indexOf(target);
    if (idx < 0) return text;
    return (
      <>
        {text.slice(0, idx)}
        <em className="it">{target}</em>
        {text.slice(idx + target.length)}
      </>
    );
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
 * Trainer profile: hero, Markdown description + visit sidebar, FAQ, related.
 *
 * @param props - Trainer record.
 * @returns Trainer page.
 */
export function TrainerView({
  trainer,
  relatedTrainers = [],
}: TrainerViewProps) {
  const detail = trainer.detail;
  const first = trainer.name.split(" ")[0];
  const others = relatedTrainers.filter((item) => item.key !== trainer.key);

  const crumbs = detail
    ? detail.hero.crumbs.map((item) =>
        item.href ? { label: item.label, href: item.href } : { label: item.label },
      )
    : [
        { label: "Home", href: "/" },
        { label: "Trainers", href: "/trainers" },
        { label: trainer.name },
      ];

  const heroTitle = detail
    ? emphasize(detail.hero.title, detail.hero.accent)
    : emphasize(trainer.name);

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
                {detail ? detail.hero.role : trainer.role}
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
                src={trainer.image}
                alt={trainer.imageAlt}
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
                {detail.bodyMarkdown?.trim() ? (
                  <BlogMarkdown source={detail.bodyMarkdown} />
                ) : (
                  detail.intro.parts.map((paragraph, pIdx) => (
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
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className={pages.prose}>
              <h2 style={{ marginTop: 0 }}>About {first}</h2>
              <p>{trainer.bio}</p>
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
                key={item.key}
                href={trainerPath(item)}
                imageSrc={item.image}
                imageAlt={`${item.name}, ${detail?.related.roles[item.key] ?? item.role}`}
                imageSizes="(max-width: 900px) 100vw, 33vw"
                aspectRatio="4 / 5"
                imagePosition="center 18%"
                title={item.name}
                excerpt={detail?.related.roles[item.key] ?? item.role}
              />
            ))}
          </div>
        </div>
      </section>
      <PageCta content={PAGE_CTA_VISIT} />
    </PagesShell>
  );
}
