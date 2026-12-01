/**
 * @fileoverview Zobayer Hosen trainer profile content & SEO brief.
 * @module features/trainers/lib/details/zobayer-hosen
 */

import type { TrainerDetail } from "@/features/trainers/types/trainer-detail";
import { PHOTO } from "@/libs/catalog";

/** Detail document for `/trainer/zobayer-hosen`. */
export const ZOBAYER_HOSEN_DETAIL: TrainerDetail = {
  slug: "zobayer-hosen",
  meta: {
    title: "Zobayer Hosen, Founder of DSCA | Barista Academy Dhaka",
    description:
      "Zobayer Hosen founded Dhaka Specialty Coffee Academy to professionalise Bangladesh's coffee industry. Meet the founder and visit the academy.",
  },
  hero: {
    crumbs: [
      { label: "Home", href: "/" },
      { label: "Trainers", href: "/trainers" },
      { label: "Zobayer Hosen" },
    ],
    role: "Founder and CEO",
    title: "Zobayer Hosen, Founder and CEO of Dhaka Specialty Coffee Academy",
    accent: "Founder and CEO",
    sub: "Zobayer built DSCA from the ground up to give Bangladesh's coffee industry a trained, professional workforce.",
    cta: { label: "Visit the Academy", href: "/contact" },
  },
  intro: {
    title: "Who is Zobayer at DSCA?",
    parts: [
      [
        { text: "Zobayer Hosen is the founder and CEO of " },
        { text: "Dhaka Specialty Coffee Academy (DSCA)", href: "/about" },
        {
          text: ", a barista training academy in Farmgate, Dhaka. DSCA says it is the first ISO-certified barista training institute in Bangladesh, certified to ",
        },
        { text: "ISO 9001:2015", href: "/certificate" },
        { text: "." },
      ],
    ],
  },
  quote: {
    paragraphs: [
      "Years ago I watched a young barista in a café freeze when the morning rush hit. He wanted to do well. Nobody had ever given him the time to practise. He had learned from a quick demo, and the machine was running faster than his confidence.",
      "That moment stayed with me. I thought about how many people in Bangladesh love coffee and want a career in it, and how few get a proper place to learn.",
      "So I built DSCA from the ground up.",
      "Today our students train on professional espresso machines, precision grinders, digital scales, and the same milk and brewing tools they will use behind a real bar. They practise until the rush stops feeling like a rush. When they hold their first certificate, I see the same young man from that café, standing a little taller.",
      "We are ISO 9001:2015 certified because every student who trusts us with their future deserves a standard they can see.",
    ],
    author: "Zobayer Hosen",
    role: "Founder and CEO, Dhaka Specialty Coffee Academy",
    image: {
      src: PHOTO.bar,
      alt: "Commercial espresso machines and grinders on the DSCA training floor in Farmgate",
      caption:
        "Commercial espresso machines, precision grinders, and real bar stations at DSCA Farmgate.",
    },
  },
  visit: {
    title: "Meet the founder in person",
    body: "The quickest way to judge an academy is to walk through it. Visit DSCA in Farmgate, see the training floor, and ask for the person responsible for it all.",
    addressLabel: "Address",
    address: "House 34/A, Indira Road, Farmgate, Dhaka-1215",
    hoursLabel: "Hours",
    hours: "Saturday to Friday, 9:00 am to 9:00 pm",
    phoneLabel: "Phone",
    phone: "(+880) 181054-5545",
    phoneHref: "tel:+8801810545545",
    cta: { label: "Book a Visit", href: "/contact" },
    links: [
      { label: "About DSCA", href: "/about" },
      { label: "Verify a certificate", href: "/certificate" },
    ],
  },
  faq: {
    title: "Frequently asked questions",
    items: [
      [
        "Who founded Dhaka Specialty Coffee Academy?",
        "Zobayer Hosen is the founder and CEO of DSCA.",
      ],
      [
        "Is DSCA the first ISO-certified barista institute in Bangladesh?",
        "DSCA says so. The academy holds ISO 9001:2015 certification, and you can ask to see the certificate when you visit or check a DSCA certificate on our certificate verification page (/certificate).",
      ],
      [
        "What is Zobayer Hosen's role at DSCA?",
        "He is founder and CEO, responsible for the academy's direction, standards, and quality management.",
      ],
      [
        "Where can I meet the DSCA team?",
        "At the academy on Indira Road in Farmgate, Saturday to Friday, 9:00 am to 9:00 pm.",
      ],
    ],
  },
  related: {
    title: "Related trainers",
    cta: { label: "View all trainers", href: "/trainers" },
    roles: {
      mehedy: "Head of Operations.",
      abdullah: "Brewing Specialist.",
      motaher: "Head Barista Training Specialist.",
    },
  },
  schema: {
    jobTitle: "Founder and CEO",
    isFounder: true,
    knowsAbout: [
      "Barista training",
      "Specialty coffee education",
      "ISO 9001:2015 quality management",
    ],
  },
};

