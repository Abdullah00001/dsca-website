/**
 * @fileoverview Trainers pillar copy. Profile biographies stay in the catalog.
 * @module features/trainers/lib/pillar-content
 */

import type { PageCtaContent } from "@/libs/page-cta";

/** One trainer card on the pillar. The slug lives on the catalog record. */
export type PillarTrainer = {
  id: "zobayer" | "mehedy" | "abdullah" | "motaher";
  role: string;
  bio: string;
  cta: string;
};

/** Question and answer, in the order shown on the page. */
export type PillarFaq = readonly [string, string];

/** Pillar metadata and section copy. */
export const TRAINER_PILLAR = {
  meta: {
    title: "Barista Trainers in Dhaka | DSCA Instructors",
    description:
      "Meet the trainers at Dhaka Specialty Coffee Academy. ISO 9001:2015 certified barista training in Farmgate. See who teaches and book a visit.",
  },
  hero: {
    crumb: "Trainers",
    titleBefore: "Learn Barista Skills from DSCA's",
    titleAccent: "Trainers",
    titleAfter: "in Dhaka",
    sub: "Dhaka Specialty Coffee Academy puts you at the machine with working coffee professionals. Meet the people who teach espresso, brewing, and latte art at our Farmgate academy.",
    primary: { label: "Book a Visit to Meet the Trainers", href: "/contact" },
    secondary: { label: "See Barista Courses", href: "/courses" },
    trust: [
      "ISO 9001:2015 certified.",
      "1,000+ students trained.",
      "Rated 4.9 on Google by 38+ reviewers.",
    ],
    ticker: ["Show it", "Then do it", "Taste", "Adjust", "Repeat"] as const,
  },
  roster: {
    title: "Meet the trainers",
    people: [
      {
        id: "zobayer",
        role: "Founder and CEO.",
        bio: "Zobayer built DSCA from the ground up to professionalise Bangladesh's coffee industry, and he established the academy's ISO-certified standard of training.",
        cta: "Learn more about Zobayer",
      },
      {
        id: "mehedy",
        role: "Head of Operations.",
        bio: "Mehedy runs academy operations and trains both new baristas and working café staff. His focus is espresso technique, equipment handling, and getting students job-ready fast.",
        cta: "Learn more about Mehedy",
      },
      {
        id: "abdullah",
        role: "Brewing Specialist.",
        bio: "Abdullah teaches precision espresso extraction, specialty brewing methods, and latte art. Students who want to understand why a shot tastes the way it does learn it from him.",
        cta: "Learn more about Nahid",
      },
      {
        id: "motaher",
        role: "Head Barista Training Specialist.",
        bio: "Motaher leads hands-on barista training on the academy floor, working with career-entry baristas and café professionals. With 5 years in specialty coffee, Ebon has taught more than 200 students at DSCA.",
        cta: "Learn more about Ebon",
      },
    ] as const satisfies readonly PillarTrainer[],
  },
  method: {
    title: "How DSCA trainers teach",
    lead: "The five areas below follow what DSCA's trainers teach.",
    items: [
      {
        title: "Espresso technique.",
        body: "Dose, grind, extraction, and tasting, repeated until your shots are consistent.",
      },
      {
        title: "Equipment handling.",
        body: "Daily care of the espresso machine and grinder, so the equipment works the same on Monday and on Friday.",
      },
      {
        title: "Specialty brewing.",
        body: "Methods beyond espresso, taught with attention to what each one does to flavor.",
      },
      {
        title: "Milk and latte art.",
        body: "Steaming, pouring, and the pattern work customers photograph.",
      },
      {
        title: "Speed with accuracy.",
        body: "Working at café pace without losing the quality of the cup.",
      },
    ],
  },
  audience: {
    title: "Who learns from our trainers?",
    items: [
      "Career-entry baristas who want a first job in a café, and want to arrive able to work a bar.",
      "Working café professionals who want to tighten technique, speed, and consistency.",
    ],
  },
  iso: {
    title: "Why the ISO 9001:2015 certification matters to a student",
    body: "ISO 9001:2015 is a quality management standard. It sets requirements for documented, regularly reviewed processes. Ask to see the certificate on your visit.",
  },
  visit: {
    title: "Visit the academy",
    body: "Sit in on the floor, see the equipment, and talk to a trainer before you decide.",
    addressLabel: "Address",
    address:
      "House 34/A, Indira Road, Farmgate (Kazi & Chitra Square, Lift-5, next to Kutubbag Darbar Sharif), Dhaka-1215",
    hoursLabel: "Hours",
    hours: "Saturday to Friday, 9:00 am to 9:00 pm",
    phoneLabel: "Phone",
    phone: "(+880) 181054-5545",
    phoneHref: "tel:+8801810545545",
    cta: { label: "Book a Visit", href: "/contact" },
  },
  faq: {
    title: "Frequently asked questions",
    items: [
      [
        "Who teaches at Dhaka Specialty Coffee Academy?",
        "DSCA's training team includes founder Zobayer Hosen, head of operations Mehedy Hasan, brewing specialist Abdullah Al Nahid, and head barista training specialist Motaher Hossain Ebon. Each has a profile page with their focus areas.",
      ],
      [
        "Where is DSCA located?",
        "DSCA is at House 34/A, Indira Road, Farmgate, Dhaka-1215, next to Kutubbag Darbar Sharif. It is open Saturday to Friday, 9:00 am to 9:00 pm.",
      ],
      [
        "Do I need experience to learn from DSCA's trainers?",
        "No. The trainers teach career-entry baristas who are starting from zero, and working café professionals who want to improve.",
      ],
      [
        "Is DSCA ISO certified?",
        "Yes. DSCA holds ISO 9001:2015 certification and says it was the first ISO-certified barista training institute in Bangladesh.",
      ],
      [
        "What will I learn from the trainers?",
        "Espresso technique, equipment handling, specialty brewing methods, milk steaming, and latte art, with a focus on working at café speed.",
      ],
      [
        "Can working baristas train at DSCA?",
        "Yes. Trainers work with café professionals who want to sharpen technique, speed, and consistency.",
      ],
      [
        "How do I meet a trainer before enrolling?",
        "Call (+880) 181054-5545 or use the contact page to book a visit to the academy in Farmgate.",
      ],
      [
        "Which trainer should I choose?",
        "Choose Abdullah Al Nahid for extraction science and brewing methods, Mehedy Hasan for job-ready speed and equipment, and Motaher Hossain Ebon for hands-on floor training. Zobayer Hosen can tell you how the academy is run and where it is headed.",
      ],
    ] as const satisfies readonly PillarFaq[],
  },
} as const;

/** Closing band. Eyebrow matches the shared page CTA. */
export const TRAINER_PILLAR_CTA: PageCtaContent = {
  eyebrow: "Next batch · 12 seats",
  titleBefore: "Meet your trainer before you",
  titleAccent: "commit",
  body: "Visit the academy in Farmgate. Walk the floor, ask the questions you have, and see the equipment you will learn on.",
  cta: { label: "Book a Visit", href: "/contact" },
};
