/**
 * @fileoverview Contact photo hero.
 * @module features/contact/components/hero-section
 */

import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/page/page-hero";
import { CONTACT_HERO_CONTENT } from "@/features/contact/lib/hero-content";
import { PHOTO } from "@/libs/catalog";
import pages from "@/components/page/pages.module.css";

/**
 * Forest photo hero with WhatsApp and the hotline.
 *
 * @returns Hero landmark.
 */
export function HeroSection() {
  const content = CONTACT_HERO_CONTENT;

  return (
    <PageHero
      photo={PHOTO.hall}
      photoAlt={content.photoAlt}
      crumbs={[{ label: "Home", href: "/" }, { label: content.crumb }]}
      title={
        <>
          Contact <em className="it">DSCA</em>
        </>
      }
      sub={content.sub}
      extra={
        <div className={pages.actions}>
          <Button href={content.whatsapp.href} variant="dark">
            {content.whatsapp.label}
          </Button>
          <Button href={content.call.href} variant="line">
            {content.call.label}
          </Button>
        </div>
      }
    />
  );
}
