/**
 * @fileoverview Barista Advance Professional detail document.
 * @module features/courses/lib/details/advance
 */

import type { CourseDetail } from "@/features/courses/types/course-detail";

/** Detail document for `/courses/advance`. */
export const ADVANCE_COURSE_DETAIL: CourseDetail = {
  slug: "advance",
  meta: {
    title: "Barista Advance Professional Course Dhaka (22 Days) | DSCA Flagship",
    description:
      "DSCA's flagship 22-day program: specialty brewing, advanced latte art, cafe management and food safety. For future head baristas. ISO-certified.",
  },
  hero: {
    crumbs: [
      { label: "Home", href: "/" },
      { label: "Courses", href: "/courses" },
      { label: "Barista Advance Professional Course" },
    ],
    title: "Barista Advance Professional Course in Dhaka: DSCA's 22-Day Flagship Program",
    accent: "22-Day Flagship Program",
    body: "DSCA's flagship program: advanced espresso science, specialty coffee brewing (pour-over, AeroPress, V60), complex latte art, cafe management principles, and a food safety certification component. Built for those targeting senior barista or head barista roles.",
    enroll: { label: "Enroll Now", href: "/contact" },
  },
  glance: {
    title: "At a Glance",
    accent: "Glance",
    facts: [
      { label: "Duration", value: "22 days" },
      { label: "Level", value: "Advanced / flagship" },
      { label: "Price", value: "৳21,000", compareAt: "৳42,000" },
      { label: "Batch size", value: "6 students/batch" },
      { label: "Batch starts", value: "Confirmed on WhatsApp" },
    ],
  },
  quote: {
    text: "About 2,000 farmers now grow coffee commercially across seven districts in Bangladesh, according to Department of Agricultural Extension (DAE) data cited by Prothom Alo (2023). A maturing domestic supply chain means specialty sourcing and brewing knowledge, exactly what this advanced course covers, is becoming a real differentiator for senior coffee roles, not just an imported-bean skillset.",
  },
  audience: {
    title: "Who This Course Is For",
    accent: "For",
    body: "Professional-level graduates (from DSCA or elsewhere) aiming at senior barista, head barista or cafe manager roles, and entrepreneurs who want full technical command before opening their own shop.",
  },
  learn: {
    title: "What You'll Learn",
    accent: "Learn",
    items: [
      "Advanced espresso science",
      "Specialty coffee brewing: pour-over, AeroPress, V60",
      "Complex latte art",
      "Cafe management principles",
      "Food safety certification component",
    ],
  },
  certification: {
    title: "Aim higher: advanced training for SCA certification",
    accent: "SCA certification",
    body: "The 22-day flagship goes beyond barista fundamentals, adding advanced espresso science, specialty brewing and cafe management, plus a food safety certification component. It is built for senior barista, head barista and cafe manager roles.",
    image: "/assets/cert.jpg",
    imageAlt: "DSCA ISO 9001:2015 quality management certificate",
    cta: { label: "Become a SCA-certified Barista", href: "/contact" },
  },
  why: {
    title: "Why This Course at DSCA",
    accent: "DSCA",
    body: "The only DSCA level that bundles cafe management and a food safety component alongside advanced technical brewing, under the same ISO 9001:2015 standard that applies across all courses, in DSCA's longest and most comprehensive program.",
    benefits: [
      "The only DSCA level that combines advanced brewing with cafe management and a food safety component.",
      "Advanced espresso science, specialty brewing (pour-over, AeroPress, V60) and complex latte art in one program.",
      "Prepares you for senior barista, head barista, and cafe manager roles.",
      "DSCA's longest and most comprehensive program, trained under the ISO 9001:2015 standard, for owners who want full technical and operational command before opening a cafe.",
    ],
  },
  trainer: {
    title: "Trainer",
    accent: "Trainer",
    cta: { label: "See full trainer profiles", href: "/trainers" },
  },
  fees: {
    title: "Schedule and Fees",
    accent: "Fees",
    priceLabel: "Current price",
    price: "৳21,000",
    compareAt: "৳42,000",
    cta: { label: "Enroll Now", href: "/contact" },
  },
  faq: {
    title: "Frequently Asked Questions",
    accent: "Questions",
    items: [
      [
        "Do I need to complete Barista Professional before this course?",
        "The Advance Professional course assumes Professional-level skills. Graduates of DSCA's Professional course or an equivalent program elsewhere are the typical starting point.",
      ],
      [
        "Does this course include food safety certification?",
        "It includes a food safety certification component as part of the 22-day program. DSCA also offers Food Safety Management as a standalone 2-day course for those who only need that part.",
      ],
      [
        "What roles does this course prepare graduates for?",
        "Senior barista, head barista and cafe manager roles, as well as entrepreneurs planning to run their own cafe with full technical and operational command.",
      ],
    ],
  },
  footer: {
    cta: { label: "Explore All Courses", href: "/courses" },
  },
};

