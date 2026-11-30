/**
 * @fileoverview About photo hero.
 * @module features/about/components/hero-section
 */

import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/page/page-hero";
import { ABOUT_HERO_CONTENT } from "@/features/about/lib/hero-content";
import { PHOTO } from "@/libs/catalog";
import pages from "@/components/page/pages.module.css";

/**
 * Forest photo hero for About.
 *
 * @returns Hero landmark.
 */
export function HeroSection() {
  const content = ABOUT_HERO_CONTENT;

  return (
    <PageHero
      photo={PHOTO.hall}
      photoAlt={content.photoAlt}
      crumbs={[{ label: "Home", href: "/" }, { label: content.crumb }]}
      title={
        <>
          {content.titleLead} <em className="it">{content.titleAccent}</em> {content.titleTail}
        </>
      }
      sub={content.sub}
      extra={
        <>
          <p className="sub">{content.body}</p>
          <div className={pages.actions}>
            <Button href={content.primary.href}>{content.primary.label}</Button>
            <Button href={content.secondary.href} variant="ghost">{content.secondary.label}</Button>
          </div>
        </>
      }
      ticker={content.ticker}
    />
  );
}
