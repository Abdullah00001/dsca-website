/**
 * @fileoverview About program cards. Fees stay off this page.
 * @module features/about/lib/programs-content
 */

/** Course cards that link only when a detail page exists. */
export const ABOUT_PROGRAMS_CONTENT = {
  eyebrow: "Programs",
  titleLead: "Find the barista course that",
  titleAccent: "fits your goals",
  leadBefore: "Pick the level that matches where you are today. Every course includes hands-on practice, certified instruction and a DSCA completion certificate. See the",
  leadLink: { label: "barista courses in Dhaka", href: "/courses" },
  cta: { label: "See Fees, Dates and Details", href: "/courses" },
  items: [
    ["Barista Intermediate", "The quickest route from coffee lover to skilled café worker. Espresso preparation, basic milk steaming and bar workflow.", "intermediate"],
    ["Barista Professional", "A full barista skill set. Espresso extraction, milk texturing, latte art basics and front-of-house operations.", "professional"],
    ["DSCA Barista Starter Pack", "The Intermediate and Professional levels in one continuous program, with no gap between them.", "starter"],
    ["Barista Advance Professional", "Our flagship. Advanced espresso, specialty brewing, complex latte art, café management basics and food safety certification, for students aiming at senior or head-barista roles.", "advance"],
    ["Food Safety Management", "A short standalone course for café and kitchen teams.", "food"],
  ],
} as const;
