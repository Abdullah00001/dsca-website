/**
 * @fileoverview Contact hero copy.
 * @module features/contact/lib/hero-content
 */

import { WHATSAPP } from "@/libs/catalog";

/** Photo hero. The call button uses the brief's phone spelling. */
export const CONTACT_HERO_CONTENT = {
  photoAlt: "Students at the training bar during barista training in Dhaka",
  crumb: "Contact",
  title: "Contact DSCA",
  sub: "Ask about fees, batch dates or which course fits your goal. A member of our team answers every enquiry personally.",
  whatsapp: { label: "Message Us on WhatsApp", href: WHATSAPP },
  call: { label: "Call (+880) 181054-5545", href: "tel:+8801810545545" },
} as const;
