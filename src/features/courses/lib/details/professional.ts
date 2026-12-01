/**
 * @fileoverview Barista Professional detail document.
 * @module features/courses/lib/details/professional
 */

import type { CourseDetail } from "@/features/courses/types/course-detail";

/** Detail document for `/courses/professional`. */
export const PROFESSIONAL_COURSE_DETAIL: CourseDetail = {
  slug: "professional",
  meta: {
    title: "Barista Professional Course in Dhaka (10 Days) | DSCA",
    description:
      "Build a complete barista skillset in 10 days: espresso theory, latte art basics and cafe operations. ISO-certified training at DSCA, Farmgate.",
  },
  hero: {
    crumbs: [
      { label: "Home", href: "/" },
      { label: "Courses", href: "/courses" },
      { label: "Barista Professional Course" },
    ],
    title: "Barista Professional Course in Dhaka",
    accent: "Dhaka",
    body: "A complete barista skill set built over ten days of structured, hands-on practice: espresso extraction theory, milk texturing for latte art, and front-of-house cafe operations. Graduates leave job-ready for Dhaka's growing cafe market.",
    enroll: { label: "Enroll Now", href: "/contact" },
  },
  glance: {
    title: "At a Glance",
    accent: "Glance",
    facts: [
      { label: "Duration", value: "10 days" },
      { label: "Level", value: "Intermediate to Professional" },
      { label: "Price", value: "৳14,000", compareAt: "৳23,333" },
      { label: "Batch size", value: "6 students/batch" },
      { label: "Batch starts", value: "Confirmed on WhatsApp" },
    ],
  },
  quote: {
    text: "Bangladesh's hotel and restaurant sector added roughly 11.68 lakh (1.17 million) new jobs between 2010 and 2021, according to a Bangladesh Bureau of Statistics sectoral survey reported by The Business Standard (2022). A decade of sustained hiring growth in food service is exactly the hiring market a 10-day, job-ready barista credential is built for.",
  },
  audience: {
    title: "Who This Course Is For",
    accent: "For",
    body: "Graduates of a basic or intermediate course (at DSCA or elsewhere) who want to go job-ready, working cafe staff upgrading their skills, and entrepreneurs who want to run their own machine competently.",
  },
  learn: {
    title: "What You'll Learn",
    accent: "Learn",
    items: [
      "Espresso extraction theory and hands-on practice",
      "Milk texturing for latte art fundamentals",
      "Grinder calibration and machine maintenance",
      "Cafe workflow and front-of-house operations",
      "Customer service standards for a professional bar",
    ],
  },
  certification: {
    title: "Train for SCA certification and a job-ready skillset",
    accent: "job-ready skillset",
    body: "The 10-day Barista Professional course covers extraction theory, latte art basics and cafe operations, building the complete, job-ready skillset that supports your path to SCA certification. Training runs under DSCA's ISO 9001:2015 standard, with job placement assistance after you graduate.",
    image: "/assets/cert.jpg",
    imageAlt: "DSCA ISO 9001:2015 quality management certificate",
    cta: { label: "Become a SCA-certified Barista", href: "/contact" },
  },
  why: {
    title: "Why This Course at DSCA",
    accent: "DSCA",
    body: "A structured 10-day curriculum instead of ad hoc on-the-job learning, real cafe equipment, the ISO 9001:2015 training standard applied throughout, and job placement assistance once you graduate.",
    benefits: [
      "A structured 10-day curriculum in place of ad hoc on-the-job learning.",
      "Extraction theory, latte art basics and cafe operations in one course, so you leave with a complete, job-ready skillset.",
      "Real cafe equipment and the ISO 9001:2015 training standard throughout the course.",
      "Job placement assistance after graduation, including CV guidance and referrals within DSCA's cafe network.",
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
    price: "৳14,000",
    compareAt: "৳23,333",
    cta: { label: "Enroll Now", href: "/contact" },
  },
  faq: {
    title: "Frequently Asked Questions",
    accent: "Questions",
    items: [
      [
        "What is the difference between Barista Intermediate and Barista Professional?",
        "Intermediate (3 days) covers the fundamentals. Professional (10 days) builds a complete, job-ready skillset including extraction theory, latte art basics and cafe operations.",
      ],
      [
        "Does the Professional course include job placement help?",
        "Yes. DSCA provides job placement assistance to graduates, including CV guidance and referrals within its cafe network.",
      ],
      [
        "Can I skip Intermediate and go straight to Professional?",
        "The Professional course assumes some prior familiarity with espresso basics. If you are a complete beginner, DSCA's Starter Pack bundles both levels without a gap.",
      ],
    ],
  },
  footer: {
    cta: { label: "Explore All Courses", href: "/courses" },
  },
};

