/**
 * @fileoverview About page (reference `pages.about`).
 */

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageCta } from "@/components/ui/page-cta";
import { PAGE_CTA_CAREER } from "@/libs/page-cta";
import { PrinciplesSection } from "@/features/about/components/principles-section";
import { FaqList } from "@/components/page/faq-list";
import { PageHero } from "@/components/page/page-hero";
import { PagesShell } from "@/components/page/pages-shell";
import styles from "@/components/page/pages.module.css";
import about from "@/features/about/styles/about-view.module.css";
import {
  ABOUT_FAQ,
  ABOUT_PROGRAMS,
  ABOUT_ROLES,
  ABOUT_STORY,
  ABOUT_TRUST,
  ABOUT_WHY,
} from "@/features/about/lib/about-content";
import {
  ADDRESS,
  COURSE_IMAGE,
  COURSES,
  HOURS,
  PHONE,
  PHOTO,
  TEL,
  TRAINER_IMAGE,
  TRAINERS,
  WHATSAPP,
} from "../lib";
import { listCourseDetailSlugs } from "@/features/courses/services/courses.service";
import { ISO_CONTENT } from "@/features/home/lib/iso-content";
import layout from "@/styles/layout.module.css";

const MAPS = "https://maps.google.com/?q=Dhaka+Specialty+Coffee+Academy+Farmgate";

/**
 * About DSCA: story, principles, team, campus, and programs.
 *
 * @returns About page.
 */
export function AboutView() {
  return (
    <PagesShell>
      <PageHero
        photo={PHOTO.hall}
        photoAlt="Students at the training bar during barista training in Dhaka"
        crumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
        title={
          <>
            About Dhaka <em className="it">Specialty</em> Coffee Academy
          </>
        }
        sub="A barista training institute in Farmgate, Dhaka, built around real equipment, small batches and a job at the end of it."
        extra={
          <>
            <p className="sub">
              DSCA exists to give Bangladeshi coffee professionals the same quality of training you would find in established specialty coffee markets. Whether you are pouring your first shot or running a café bar today, you learn on commercial machines, with working professionals, in a space that looks and runs like a real café.
            </p>
            <div className={styles.actions}>
              <Button href="/courses">Explore Barista Courses</Button>
              <Button href={WHATSAPP} variant="ghost">Request a Free Callback</Button>
            </div>
          </>
        }
        ticker={ABOUT_TRUST}
      />

      <section className={`${styles.section} ${layout.g}`}>
        <div className={`${layout.in} ${styles.grid} ${styles.g2}`} style={{ gap: "clamp(32px, 6vw, 96px)" }}>
          <div>
            <p className={styles.eyebrow}>Our story</p>
            <h2 className={styles.display}>Why we <em className="it">built DSCA</em></h2>
          </div>
          <div className={styles.prose}>
            {ABOUT_STORY.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <PrinciplesSection />

      <section className={`${styles.section} ${layout.g}`}>
        <div className={layout.in}>
          <p className={styles.eyebrow}>Why students choose DSCA</p>
          <h2 className={styles.display}>
            Why DSCA is a trusted barista training institute <em className="it">in Dhaka</em>
          </h2>
          <ol className={about.reasons}>
            {ABOUT_WHY.map(([title, body], index) => (
              <li key={title} className={about.reason}>
                <span className={about.reasonIndex}>0{index + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${styles.section} ${styles.band} ${layout.g}`}>
        <div className={`${layout.in} ${styles.grid} ${styles.g2}`} style={{ gap: "clamp(32px, 6vw, 96px)", alignItems: "center" }}>
          <div>
            <p className={styles.eyebrow}>ISO 9001:2015 certification</p>
            <h2 className={styles.display}>
              Training held to an <em className="it">international quality standard</em>
            </h2>
            <p className={styles.sub}>
              DSCA is ISO 9001:2015 certified. ISO 9001 is a quality management standard, and it applies to how we run the academy: a structured curriculum, consistent delivery from batch to batch, and results we can measure. For students, that means the course you join is planned, documented and reviewed, and it is taught to the same standard every time.
            </p>
          </div>
          <figure className={about.badge}>
            <div className={about.badgeCard}>
              <Image
                src={ISO_CONTENT.certImage.src}
                alt={ISO_CONTENT.certImage.alt}
                width={500}
                height={647}
                className={about.certImg}
                sizes="(max-width: 900px) 90vw, 380px"
              />
            </div>
          </figure>
        </div>
      </section>

      <section className={`${styles.section} ${layout.g}`}>
        <div className={layout.in}>
          <p className={styles.eyebrow}>Our team</p>
          <h2 className={styles.display}>Meet the people who teach and <em className="it">run DSCA</em></h2>
          <p className={`${styles.sub} ${about.lead}`}>
            DSCA is led by coffee professionals who still work in the craft. Here are the people behind the academy.
          </p>
          <div className={`${styles.grid} ${styles.g4}`}>
            {TRAINERS.map((trainer) => (
              <Card
                key={trainer.id}
                href={`/trainers/${trainer.id}`}
                imageSrc={TRAINER_IMAGE[trainer.id]}
                imageAlt={`${trainer.n}, ${ABOUT_ROLES[trainer.id] ?? trainer.r}`}
                imageSizes="(max-width: 800px) 100vw, 25vw"
                aspectRatio="4 / 5"
                imagePosition="center 18%"
                tag={ABOUT_ROLES[trainer.id] ?? trainer.r}
                title={trainer.n}
                excerpt={trainer.b}
              />
            ))}
          </div>
          <div style={{ marginTop: 44 }}>
            <Button href="/trainers" variant="line">Meet the full team</Button>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.band} ${layout.g}`}>
        <div className={layout.in}>
          <p className={styles.eyebrow}>Facilities and location</p>
          <h2 className={styles.display}>A training café in <em className="it">Farmgate, Dhaka</em></h2>
          <p className={`${styles.sub} ${about.lead}`}>
            Our campus is set up as a working café, with commercial espresso machines, precision grinders and brewing stations for pour-over, AeroPress and V60. Students rotate through each station, so practice time is spent making drinks, not waiting for a turn.
          </p>
          <div className={`${styles.grid} ${styles.g3}`} style={{ marginBottom: 44 }}>
            {[
              [PHOTO.bar, "Hands-on practice", "Hands-on barista training in Dhaka on a commercial espresso bar"],
              [PHOTO.hall, "Student workshops and events", "Students in a DSCA workshop"],
              [PHOTO.lounge, "Certificate handover", "Certificate handover after barista training in Dhaka"],
            ].map(([src, label, alt]) => (
              <Card
                key={label}
                imageSrc={src}
                imageAlt={alt}
                imageSizes="33vw"
                tag={label}
              />
            ))}
          </div>
          <div className={about.facts}>
            <div className={about.fact}>
              <b>Address</b>
              <p>{ADDRESS}</p>
            </div>
            <div className={about.fact}>
              <b>Phone / WhatsApp</b>
              <p><a href={TEL}>{PHONE}</a></p>
            </div>
            <div className={about.fact}>
              <b>Hours</b>
              <p>{HOURS}</p>
            </div>
          </div>
          <div className={styles.actions}>
            <Button href={MAPS}>Get Directions</Button>
            <Button href="/contact" variant="ghost">Visit Us for a Campus Tour</Button>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${layout.g}`}>
        <div className={layout.in}>
          <p className={styles.eyebrow}>Programs</p>
          <h2 className={styles.display}>Find the barista course that <em className="it">fits your goals</em></h2>
          <p className={`${styles.sub} ${about.lead}`}>
            Pick the level that matches where you are today. Every course includes hands-on practice, certified instruction and a DSCA completion certificate. See the{" "}
            <Link className={about.textLink} href="/courses">barista courses in Dhaka</Link>.
          </p>
          <div className={`${styles.grid} ${styles.g3}`}>
            {ABOUT_PROGRAMS.map(([title, body, slug]) => {
              const course = COURSES.find((item) => item.id === slug);
              const href = listCourseDetailSlugs().includes(slug) ? `/courses/${slug}` : undefined;
              return (
                <Card
                  key={slug}
                  href={href}
                  imageSrc={COURSE_IMAGE[slug] ?? PHOTO.bar}
                  imageAlt=""
                  imageSizes="(max-width: 900px) 100vw, 33vw"
                  tag={course?.lv}
                  title={title}
                  excerpt={body}
                />
              );
            })}
          </div>
          <div style={{ marginTop: 44 }}>
            <Button href="/courses">See Fees, Dates and Details</Button>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.band} ${layout.g}`}>
        <div className={`${layout.in} ${styles.grid} ${styles.g2}`}>
          <div>
            <p className={styles.eyebrow}>FAQ</p>
            <h2 className={styles.display}>Questions students ask <em className="it">before they join</em></h2>
          </div>
          <FaqList items={ABOUT_FAQ} tone="dark" />
        </div>
      </section>

      <PageCta
        content={{
          ...PAGE_CTA_CAREER,
          secondary: { label: "Request a Free Callback", href: WHATSAPP },
        }}
      />
    </PagesShell>
  );
}
