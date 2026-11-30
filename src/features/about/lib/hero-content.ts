/**
 * @fileoverview About hero copy and CTA destinations.
 * @module features/about/lib/hero-content
 */

import { WHATSAPP } from "@/libs/catalog";

/** Photo hero for the About page. */
export const ABOUT_HERO_CONTENT = {
  photoAlt: "Students at the training bar during barista training in Dhaka",
  crumb: "About",
  titleLead: "About Dhaka",
  titleAccent: "Specialty",
  titleTail: "Coffee Academy",
  sub: "A barista training institute in Farmgate, Dhaka, built around real equipment, small batches and a job at the end of it.",
  body: "DSCA exists to give Bangladeshi coffee professionals the same quality of training you would find in established specialty coffee markets. Whether you are pouring your first shot or running a café bar today, you learn on commercial machines, with working professionals, in a space that looks and runs like a real café.",
  primary: { label: "Explore Barista Courses", href: "/courses" },
  secondary: { label: "Request a Free Callback", href: WHATSAPP },
  ticker: [
    "ISO 9001:2015 Certified",
    "1,000+ Students Trained",
    "Small Batches, Individual Attention",
    "Job Placement Assistance",
  ],
} as const;
