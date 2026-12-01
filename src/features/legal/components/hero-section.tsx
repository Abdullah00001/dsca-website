/**
 * @fileoverview Legal photo hero.
 * @module features/legal/components/hero-section
 */

import { PageHero } from "@/components/page/page-hero";
import { LEGAL_PAGES, type LegalSlug } from "@/features/legal/lib/legal-slugs";
import { PHOTO } from "@/libs/catalog";

/**
 * Props for {@link HeroSection}.
 */
export type HeroSectionProps = {
  slug: LegalSlug;
  updatedLabel: string;
};

/**
 * Forest photo hero for a legal page.
 *
 * @param props - Which document, and the date from its file.
 * @returns Hero landmark.
 */
export function HeroSection({ slug, updatedLabel }: HeroSectionProps) {
  const page = LEGAL_PAGES[slug];

  return (
    <PageHero
      photo={PHOTO.hall}
      crumbs={[{ label: "Home", href: "/" }, { label: page.crumb }]}
      title={
        <>
          {page.titleLead} <em>{page.titleAccent}</em>
        </>
      }
      sub={`Last updated ${updatedLabel}`}
    />
  );
}
