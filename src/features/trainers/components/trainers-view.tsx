/**
 * @fileoverview Trainers pillar coordinator.
 * @module features/trainers/components/trainers-view
 */

import { PagesShell } from "@/components/page/pages-shell";
import { AudienceSection } from "@/features/trainers/components/audience-section";
import { CtaSection } from "@/features/trainers/components/cta-section";
import { FaqSection } from "@/features/trainers/components/faq-section";
import { HeroSection } from "@/features/trainers/components/hero-section";
import { IsoSection } from "@/features/trainers/components/iso-section";
import { MethodSection } from "@/features/trainers/components/method-section";
import { RosterSection } from "@/features/trainers/components/roster-section";
import { VisitSection } from "@/features/trainers/components/visit-section";
import { getGoogleReviewSummary } from "@/libs/google-reviews";

/**
 * Trainers pillar. Sections own their copy and styles.
 *
 * @returns Trainers page view.
 */
export async function TrainersView() {
  const google = await getGoogleReviewSummary();

  return (
    <PagesShell>
      <HeroSection google={google} />
      <RosterSection />
      <MethodSection />
      <AudienceSection />
      <IsoSection />
      <VisitSection />
      <FaqSection />
      <CtaSection />
    </PagesShell>
  );
}
