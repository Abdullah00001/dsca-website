/**
 * @fileoverview Abdullah Al Nahid trainer profile content & SEO brief.
 * @module features/trainers/lib/details/abdullah-al-nahid
 */

import type { TrainerDetail } from "@/features/trainers/types/trainer-detail";
import { PHOTO } from "@/libs/catalog";

/** Detail document for `/trainer/abdullah-al-nahid`. */
export const ABDULLAH_AL_NAHID_DETAIL: TrainerDetail = {
  slug: "abdullah-al-nahid",
  meta: {
    title: "Abdullah Al Nahid, Brewing Specialist and Trainer | DSCA",
    description:
      "Abdullah Al Nahid teaches precision espresso extraction, specialty brewing, and latte art at Dhaka Specialty Coffee Academy. Meet him in Farmgate.",
  },
  hero: {
    crumbs: [
      { label: "Home", href: "/" },
      { label: "Trainers", href: "/trainers" },
      { label: "Abdullah Al Nahid" },
    ],
    role: "Brewing Specialist",
    title: "Abdullah Al Nahid, Brewing Specialist at Dhaka Specialty Coffee Academy",
    accent: "Brewing Specialist",
    sub: "Abdullah teaches precision espresso extraction, specialty brewing methods, and latte art. Learn why a shot tastes the way it does and how to change it.",
    cta: { label: "Book a Visit", href: "/contact" },
  },
  intro: {
    title: "Who is Abdullah Al Nahid at DSCA?",
    parts: [
      [
        { text: "Abdullah Al Nahid is the Brewing Specialist at " },
        { text: "Dhaka Specialty Coffee Academy (DSCA)", href: "/about" },
        {
          text: " in Farmgate, Dhaka. He specializes in precision espresso extraction, specialty brewing methods, and latte art, and DSCA describes him as one of Dhaka's most accomplished coffee educators.",
        },
      ],
    ],
  },
  stats: [
    { value: "4", label: "Years in Barista Training" },
    { value: "Espresso Specialist", label: "At reputed cafés in Dhaka" },
    { value: "ISO Certified", label: "Trained as a Barista & Trainer" },
    { value: "160+", label: "Students were taught under Nahid" },
  ],
  teaches: {
    title: "What Nahid teaches",
    items: [
      {
        title: "Precision espresso extraction.",
        body: "Reading a shot, adjusting grind, dose, and time, and tasting the result.",
      },
      {
        title: "Specialty brewing methods.",
        body: "Brewing techniques beyond the espresso machine, and how each changes flavor.",
      },
      {
        title: "Latte art.",
        body: "Milk texture and pouring control, from a clean base to finished patterns.",
      },
    ],
  },
  audience: {
    title: "Who can learn under Nahid?",
    lead: "Nahid works with two groups.",
    items: [
      "Students who want to understand coffee at the level of extraction and brewing",
      "Students who are curious about why a shot tastes the way it does.",
    ],
  },
  media: {
    src: PHOTO.lounge,
    alt: "Specialty brewing and espresso training stations inside DSCA Farmgate",
    caption:
      "Precision extraction, specialty brewing, and latte art practice at DSCA Farmgate.",
  },
  visit: {
    title: "Learn from Nahid",
    body: "Visit the academy, see the training floor, and ask about extraction and brewing.",
    addressLabel: "Address",
    address: "House 34/A, Indira Road, Farmgate, Dhaka-1215",
    hoursLabel: "Hours",
    hours: "Saturday to Friday, 9:00 am to 9:00 pm",
    phoneLabel: "Phone",
    phone: "(+880) 181054-5545",
    phoneHref: "tel:+8801810545545",
    cta: { label: "Book a Visit", href: "/contact" },
    links: [
      { label: "See training gallery", href: "/gallery" },
      { label: "View all trainers", href: "/trainers" },
    ],
  },
  faq: {
    title: "Frequently asked questions",
    items: [
      [
        "Who is Abdullah Al Nahid?",
        "Abdullah Al Nahid is the Brewing Specialist and a trainer at Dhaka Specialty Coffee Academy.",
      ],
      [
        "What does Abdullah Al Nahid teach?",
        "Precision espresso extraction, specialty brewing methods, and latte art.",
      ],
      [
        "Where can I learn latte art in Dhaka?",
        "Abdullah Al Nahid teaches latte art at DSCA, Indira Road, Farmgate.",
      ],
      [
        "How do I meet Abdullah Al Nahid?",
        "Call (+880) 181054-5545 or use the contact page to book a visit.",
      ],
    ],
  },
  related: {
    title: "Related trainers",
    cta: { label: "View all trainers", href: "/trainers" },
    roles: {
      mehedy: "Head of Operations.",
      zobayer: "Founder & CEO.",
      motaher: "Head Barista Training Specialist.",
    },
  },
  schema: {
    jobTitle: "Brewing Specialist",
    knowsAbout: [
      "Espresso extraction",
      "Specialty coffee brewing",
      "Latte art",
    ],
  },
};

