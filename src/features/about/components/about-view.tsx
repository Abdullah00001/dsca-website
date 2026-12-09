/**
 * @fileoverview About view coordinator — composes about feature sections.
 * @module features/about/components/about-view
 */

import { PageCta } from "@/components/ui/page-cta";
import { PagesShell } from "@/components/page/pages-shell";
import { CampusSection } from "@/features/about/components/campus-section";
import { FaqSection } from "@/features/about/components/faq-section";
import { HeroSection } from "@/features/about/components/hero-section";
import { IsoSection } from "@/features/about/components/iso-section";
import { PrinciplesSection } from "@/features/about/components/principles-section";
import { ProgramsSection } from "@/features/about/components/programs-section";
import { StorySection } from "@/features/about/components/story-section";
import { TeamSection } from "@/features/about/components/team-section";
import { WhySection } from "@/features/about/components/why-section";
import { ABOUT_PAGE_CTA } from "@/features/about/lib/cta-content";
import { getPublicTrainers } from "@/features/trainers/lib/trainers-public";

/**
 * About page composition. Sections own their copy and styles.
 */
export async function AboutView() {
  const trainers = await getPublicTrainers();

  return (
    <PagesShell>
      <HeroSection />
      <StorySection />
      <PrinciplesSection />
      <WhySection />
      <IsoSection />
      <TeamSection trainers={trainers} />
      <CampusSection />
      <ProgramsSection />
      <FaqSection />
      <PageCta content={ABOUT_PAGE_CTA} />
    </PagesShell>
  );
}
