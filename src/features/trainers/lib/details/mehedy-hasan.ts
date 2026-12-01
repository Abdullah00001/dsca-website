/**
 * @fileoverview Mehedy Hasan trainer profile content & SEO brief.
 * @module features/trainers/lib/details/mehedy-hasan
 */

import type { TrainerDetail } from "@/features/trainers/types/trainer-detail";
import { PHOTO } from "@/libs/catalog";

/** Detail document for `/trainer/mehedy-hasan`. */
export const MEHEDY_HASAN_DETAIL: TrainerDetail = {
  slug: "mehedy-hasan",
  meta: {
    title: "Mehedy Hasan, Barista Trainer in Dhaka | DSCA",
    description:
      "Meet Mehedy Hasan, Head of Operations at DSCA. He trains new baristas and café professionals in espresso technique and equipment handling.",
  },
  hero: {
    crumbs: [
      { label: "Home", href: "/" },
      { label: "Trainers", href: "/trainers" },
      { label: "Mehedy Hasan" },
    ],
    role: "Head of Operations",
    title: "Mehedy Hasan, Head of Operations and Barista Trainer at DSCA",
    accent: "Head of Operations",
    sub: "Mehedy runs academy operations at Dhaka Specialty Coffee Academy and trains new baristas and working café staff to work a bar with speed and care.",
    cta: { label: "Book a Visit", href: "/contact" },
  },
  intro: {
    title: "Who is Mehedy Hasan at DSCA?",
    parts: [
      [
        { text: "Mehedy Hasan is Head of Operations at " },
        { text: "Dhaka Specialty Coffee Academy (DSCA)", href: "/trainers" },
        {
          text: " in Farmgate, Dhaka. He trains career-entry baristas and working café professionals, with a focus on espresso technique, equipment handling, and getting students ready for a job quickly.",
        },
      ],
    ],
  },
  stats: [
    { value: "5", label: "Years in Barista Training" },
    { value: "Head Barista", label: "At reputed cafés in Dhaka" },
    { value: "ISO Certified", label: "Trained as a Barista & Trainer" },
    { value: "200+", label: "Students were taught under Mehedy" },
  ],
  teaches: {
    title: "What Mehedy teaches",
    items: [
      {
        title: "Espresso technique.",
        body: "Dose, grind, extraction, and the habits that keep shots consistent.",
      },
      {
        title: "Equipment handling.",
        body: "How to operate and look after the espresso machine and grinder.",
      },
      {
        title: "Speed to competency.",
        body: "Building the pace a busy café expects, without losing cup quality.",
      },
    ],
  },
  audience: {
    title: "Who can train under Mehedy?",
    lead: "Mehedy works with two groups.",
    items: [
      "Career-entry baristas build their skills from the start.",
      "Working café professionals improve the technique and speed they already use.",
    ],
  },
  media: {
    src: PHOTO.staff,
    alt: "Hands-on espresso and milk training on the DSCA academy bar in Farmgate",
    caption:
      "Espresso technique, machine handling, and live bar workflow at DSCA Farmgate.",
  },
  visit: {
    title: "Learn from Mehedy",
    body: "Come to the academy, watch a session, and talk to Mehedy about the pace and skills you want to build.",
    addressLabel: "Address",
    address: "House 34/A, Indira Road, Farmgate, Dhaka-1215",
    hoursLabel: "Hours",
    hours: "Saturday to Friday, 9:00 am to 9:00 pm",
    phoneLabel: "Phone",
    phone: "(+880) 181054-5545",
    phoneHref: "tel:+8801810545545",
    cta: { label: "Book a Visit", href: "/contact" },
    links: [
      { label: "Explore barista courses", href: "/courses" },
      { label: "View all trainers", href: "/trainers" },
    ],
  },
  faq: {
    title: "Frequently asked questions",
    items: [
      [
        "Who is Mehedy Hasan?",
        "Mehedy Hasan is Head of Operations at Dhaka Specialty Coffee Academy and a barista trainer.",
      ],
      [
        "What does Mehedy Hasan teach?",
        "Espresso technique, equipment handling, and the speed a working café needs.",
      ],
      [
        "Can a complete beginner train with Mehedy?",
        "Yes. He trains career-entry baristas who are starting from zero.",
      ],
      [
        "Does Mehedy train people who already work in cafés?",
        "Yes. He trains working café professionals as well as new baristas.",
      ],
      [
        "How do I book time with Mehedy Hasan?",
        "Call (+880) 181054-5545 or use the contact page to arrange a visit.",
      ],
    ],
  },
  related: {
    title: "Related trainers",
    cta: { label: "View all trainers", href: "/trainers" },
    roles: {
      zobayer: "Founder & CEO",
      abdullah: "Brewing Specialist.",
      motaher: "Head Barista Training Specialist.",
    },
  },
  schema: {
    jobTitle: "Head of Operations",
    knowsAbout: [
      "Espresso technique",
      "Barista equipment handling",
      "Barista training",
    ],
  },
};

