/**
 * @fileoverview Motaher Hossain Ebon trainer profile content & SEO brief.
 * @module features/trainers/lib/details/motaher-hossain-ebon
 */

import type { TrainerDetail } from "@/features/trainers/types/trainer-detail";
import { PHOTO } from "@/libs/catalog";

/** Detail document for `/trainer/motaher-hossain-ebon`. */
export const MOTAHER_HOSSAIN_EBON_DETAIL: TrainerDetail = {
  slug: "motaher-hossain-ebon",
  meta: {
    title: "Motaher Hossain Ebon, Head Barista Trainer in Dhaka | DSCA",
    description:
      "Meet Motaher Hossain Ebon, Head Barista Training Specialist at DSCA in Farmgate. Hands-on training for new baristas and café professionals.",
  },
  hero: {
    crumbs: [
      { label: "Home", href: "/" },
      { label: "Trainers", href: "/trainers" },
      { label: "Motaher Hossain Ebon" },
    ],
    role: "Head Barista Training Specialist",
    title: "Motaher Hossain Ebon, Head Barista Training Specialist at DSCA",
    accent: "Head Barista Training Specialist",
    sub: "Motaher trains new baristas and working café professionals at Dhaka Specialty Coffee Academy, with hands-on practice at the center.",
    cta: { label: "Book a Visit", href: "/contact" },
  },
  intro: {
    title: "Who is Motaher Hossain Ebon at DSCA?",
    parts: [
      [
        { text: "Motaher Hossain Ebon is the Head Barista Training Specialist at " },
        { text: "Dhaka Specialty Coffee Academy (DSCA)", href: "/about" },
        {
          text: " in Farmgate, Dhaka. He has hands-on experience training both career-entry baristas and working café professionals.",
        },
      ],
    ],
  },
  stats: [
    { value: "4", label: "Years in Barista Training" },
    { value: "Espresso Specialist", label: "At reputed cafés in Dhaka" },
    { value: "ISO Certified", label: "Trained as a Barista & Trainer" },
    { value: "160+", label: "Students were taught under Ebon" },
  ],
  teaches: {
    title: "What Ebon teaches",
    items: [
      {
        title: "Core barista skills.",
        body: "The routine of a bar, taught through practice on real equipment.",
      },
      {
        title: "Technique for working professionals.",
        body: "Fixing the habits that slow a shift or change the cup.",
      },
      {
        title: "Hands-on coaching.",
        body: "Watching you work and correcting what he sees while you do it.",
      },
    ],
  },
  audience: {
    title: "Who can train under Ebon?",
    lead: "Ebon works with two groups.",
    items: [
      "Career-entry baristas who are building a first set of skills",
      "Café professionals who want to improve technique they already use every day.",
    ],
  },
  media: {
    src: PHOTO.hall,
    alt: "Hands-on barista training session on the DSCA academy floor in Farmgate",
    caption:
      "Hands-on bar coaching, machine routine, and café workflow practice at DSCA Farmgate.",
  },
  visit: {
    title: "Train with Ebon",
    body: "Come to the academy, see the training floor, and talk with Motaher about where you want your skills to be in three months.",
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
        "Who is Motaher Hossain Ebon?",
        "Motaher Hossain Ebon is the Head Barista Training Specialist at Dhaka Specialty Coffee Academy.",
      ],
      [
        "Who does Motaher Hossain Ebon train?",
        "Career-entry baristas and working café professionals.",
      ],
      [
        "Can a beginner train with Motaher?",
        "Yes. He trains career-entry baristas who are new to the work.",
      ],
      [
        "Where does Motaher Hossain Ebon teach?",
        "At DSCA, House 34/A, Indira Road, Farmgate, Dhaka.",
      ],
      [
        "How do I meet Motaher Hossain Ebon?",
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
      abdullah: "Brewing Specialist.",
    },
  },
  schema: {
    jobTitle: "Head Barista Training Specialist",
    knowsAbout: ["Barista training", "Café skills coaching"],
  },
};

