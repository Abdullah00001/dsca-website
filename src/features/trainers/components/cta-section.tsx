/**
 * @fileoverview Closing visit CTA on the trainers pillar.
 * @module features/trainers/components/cta-section
 */

import { PageCta } from "@/components/ui/page-cta";
import { TRAINER_PILLAR_CTA } from "@/features/trainers/lib/pillar-content";

/**
 * “Meet your trainer before you commit,” on the shared page CTA.
 *
 * @returns Closing CTA.
 */
export function CtaSection() {
  return <PageCta content={TRAINER_PILLAR_CTA} />;
}
