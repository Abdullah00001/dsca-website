/**
 * @fileoverview Barista Intermediate detail document (English deck).
 * @module features/courses/lib/details/intermediate
 */

import type { CourseDetail } from "@/features/courses/types/course-detail";

/** Local stand-in for the Intermediate course API payload. */
export const INTERMEDIATE_COURSE_DETAIL: CourseDetail = {
  slug: "intermediate",
  meta: {
    title: "Barista Intermediate Course in Dhaka (3 Days) | DSCA",
    description:
      "Start your barista career in 3 days. Learn espresso prep, milk steaming and barista workflow on real equipment at DSCA, Farmgate. From Tk4,158.",
  },
  hero: {
    crumbs: [
      { label: "Home", href: "/" },
      { label: "Courses", href: "/courses" },
      { label: "Barista Intermediate Course" },
    ],
    title: "Barista Intermediate Course in Dhaka",
    accent: "Dhaka",
    body: "In three intensive days, you learn espresso preparation, basic milk steaming, and barista workflow — the foundation every coffee professional needs, on the same commercial equipment used in professional cafes.",
    enroll: { label: "Enroll now", href: "/contact" },
  },
  glance: {
    title: "At a Glance",
    accent: "Glance",
    facts: [
      { label: "Duration", value: "3 days" },
      { label: "Level", value: "Beginner" },
      { label: "Price", value: "৳4,158", compareAt: "৳4,950" },
      { label: "Batch size", value: "6 students/batch" },
      { label: "Batch starts", value: "Confirmed on WhatsApp" },
    ],
  },
  quote: {
    text: "Coffee is consumed in only about 15 percent of Bangladeshi households, against more than 90 percent for tea, according to The Daily Star (2025). That gap is the opportunity: as the market grows from a small base, the country needs far more trained baristas than it currently has, and a 3-day Intermediate course is the lowest-friction way to become one of them.",
  },
  audience: {
    title: "Who This Course Is For",
    accent: "For",
    body: "Complete beginners and coffee enthusiasts, students who want a short credential before committing further, and career switchers who want a low-risk first step into the coffee industry.",
  },
  learn: {
    title: "What You'll Learn",
    accent: "Learn",
    items: [
      "Espresso preparation fundamentals",
      "Basic milk steaming and texturing",
      "Grinder and espresso machine orientation",
      "Barista workflow and station setup",
      "Introduction to customer service at the bar",
    ],
  },
  certification: {
    title: "Your first step toward SCA certification",
    accent: "certification",
    body: "Barista Intermediate gives you the espresso, milk, and workflow fundamentals that later certification levels build on. Training follows DSCA's ISO 9001:2015 curriculum standard, so you start your certification path on a structured footing.",
    image: "/assets/cert.jpg",
    imageAlt: "DSCA ISO 9001:2015 quality management certificate",
    cta: { label: "Become a SCA-certified Barista", href: "/contact" },
  },
  why: {
    title: "Why This Course at DSCA",
    accent: "DSCA",
    body: "Even at entry level, DSCA trains on real commercial machines, not toy equipment, under the same ISO 9001:2015 curriculum standard that governs every DSCA course. Batches are kept small so beginners get real instructor attention from day one.",
    benefits: [
      "No experience needed: the course starts at espresso fundamentals, so you can begin from zero.",
      "Real commercial machines from day one, not toy equipment.",
      "Small batches, so beginners get real instructor attention from the first day.",
      "A short 3-day format that works as a low-risk first step, with Barista Professional or the Starter Pack as the next move.",
    ],
  },
  trainer: {
    title: "Trainer",
    accent: "Trainer",
    cta: { label: "See full trainer profile", href: "/trainers" },
  },
  fees: {
    title: "Schedule and Fees",
    accent: "Fees",
    priceLabel: "Current price",
    price: "৳4,158",
    compareAt: "৳4,950",
    cta: { label: "Enroll now", href: "/contact" },
  },
  faq: {
    title: "Frequently Asked Questions",
    accent: "Questions",
    items: [
      [
        "Do I need any prior experience for the Barista Intermediate course?",
        "No. This course assumes zero prior experience and starts from the fundamentals of espresso preparation.",
      ],
      [
        "How long is the Barista Intermediate course and what does it cost?",
        "It runs 3 days and is currently priced at ৳ 4,158 (discounted from ৳ 4,950). Confirm the live price on the Courses page before enrolling.",
      ],
      [
        "What comes after the Barista Intermediate course?",
        "Most graduates continue into the 10-day Barista Professional course, or save money by booking the combined DSCA Barista Starter Pack instead of the two courses separately.",
      ],
    ],
  },
  footer: {
    cta: { label: "Explore All courses", href: "/courses" },
  },
};
