/**
 * @fileoverview Contact page closer, in the shared page CTA.
 * @module features/contact/lib/cta-content
 */

import { WHATSAPP } from "@/libs/catalog";
import type { PageCtaContent } from "@/libs/page-cta";

/** Same closer band as before, with this page's line and WhatsApp button. */
export const CONTACT_CTA_CONTENT: PageCtaContent = {
  eyebrow: "Next batch · 12 seats",
  titleBefore: "Ready to",
  titleAccent: "Start?",
  body: "Message us today, and we will tell you when the next batch begins.",
  cta: { label: "Message Us on WhatsApp", href: WHATSAPP },
};
