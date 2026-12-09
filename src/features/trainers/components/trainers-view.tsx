/**
 * @fileoverview Trainers pillar coordinator.
 * @module features/trainers/components/trainers-view
 */

import { Suspense } from "react";
import { PagesShell } from "@/components/page/pages-shell";
import { AudienceSection } from "@/features/trainers/components/audience-section";
import { CtaSection } from "@/features/trainers/components/cta-section";
import { FaqSection } from "@/features/trainers/components/faq-section";
import { HeroSection } from "@/features/trainers/components/hero-section";
import { IsoSection } from "@/features/trainers/components/iso-section";
import { MethodSection } from "@/features/trainers/components/method-section";
import { RosterSection } from "@/features/trainers/components/roster-section";
import { VisitSection } from "@/features/trainers/components/visit-section";
import { getPublicTrainers } from "@/features/trainers/lib/trainers-public";
import { getGoogleReviewSummary } from "@/libs/google-reviews";

/**
 * Trainers body after the Google line resolves. The shell does not wait on it.
 */
async function TrainersBody() {
  const [google, trainers] = await Promise.all([
    getGoogleReviewSummary(),
    getPublicTrainers(),
  ]);

  return (
    <>
      <HeroSection google={google} />
      <RosterSection trainers={trainers} />
      <MethodSection />
      <AudienceSection />
      <IsoSection />
      <VisitSection />
      <FaqSection />
      <CtaSection />
    </>
  );
}

/**
 * Trainers pillar. Sections own their copy and styles.
 */
export function TrainersView() {
  return (
    <PagesShell>
      <Suspense fallback={<HeroSection />}>
        <TrainersBody />
      </Suspense>
    </PagesShell>
  );
}
