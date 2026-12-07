/**
 * @fileoverview Food Safety Management detail document.
 * @module features/courses/lib/details/food
 */

import type { CourseDetail } from "@/features/courses/types/course-detail";

/** Detail document for `/courses/food`. */
export const FOOD_COURSE_DETAIL: CourseDetail = {
  slug: "food",
  meta: {
    title: "Food Safety Management Course in Dhaka (2 Days) | DSCA",
    description:
      "A focused 2-day food safety certification for cafe and hospitality staff in Dhaka. ISO 9001:2015-aligned training at DSCA, from Tk4,200.",
  },
  hero: {
    crumbs: [
      { label: "Home", href: "/" },
      { label: "Courses", href: "/courses" },
      { label: "Food Safety Management Course" },
    ],
    title: "Food Safety Management Course in Dhaka: A Focused 2-Day Certification",
    accent: "2-Day Certification",
    body: "A short, focused certification in food handling and hygiene standards, built for cafe and hospitality staff who need a compliance credential without committing to a full barista program.",
    enroll: { label: "Enroll Now", href: "/contact" },
  },
  glance: {
    title: "At a Glance",
    accent: "Glance",
    facts: [
      { label: "Duration", value: "2 days" },
      { label: "Level", value: "Add-on / standalone" },
      { label: "Price", value: "৳4,200", compareAt: "৳5,000" },
      { label: "Batch size", value: "5 students/batch" },
      { label: "Batch starts", value: "Confirmed on WhatsApp" },
    ],
  },
  quote: {
    text: "As cafes multiply across Dhanmondi, Banani, Uttara and Mirpur (The Daily Star, 2025), food safety compliance is turning from a nice-to-have into a baseline hiring requirement for cafe and hospitality staff across Dhaka, not an optional extra.",
  },
  audience: {
    title: "Who This Course Is For",
    accent: "For",
    body: "Working cafe and hospitality staff who need a compliance credential, cafe owners or managers responsible for food safety sign-off, and barista students adding a credential alongside their technical training.",
  },
  learn: {
    title: "What You'll Learn",
    accent: "Learn",
    items: [
      "Food handling and hygiene fundamentals",
      "Storage and temperature control basics",
      "Compliance and documentation essentials",
      "Practical application in a cafe setting",
    ],
  },
  certification: {
    title: "Earn your food safety certificate in 2 days",
    accent: "2 days",
    body: "This standalone 2-day certification covers food handling, hygiene, storage and compliance documentation for cafe and hospitality work. Take it on its own or alongside any DSCA barista course.",
    image: "/assets/cert.jpg",
    imageAlt: "DSCA ISO 9001:2015 quality management certificate",
    cta: { label: "Get your Food Safety Certificate", href: "/contact" },
  },
  why: {
    title: "Why This Course at DSCA",
    accent: "DSCA",
    body: "Short and focused, can be taken standalone or alongside any DSCA barista course, and trained under the same ISO 9001:2015-aligned standard as every other DSCA program.",
    benefits: [
      "A short 2-day certification you can take on its own, with no barista course required.",
      "Covers food handling and hygiene, storage and temperature control, and compliance documentation.",
      "Fits alongside any DSCA barista course, so you can add it to your training.",
      "Practical application in a cafe setting, for staff, owners and managers who need a compliance credential.",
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
    price: "৳4,200",
    compareAt: "৳5,000",
    cta: { label: "Enroll Now", href: "/contact" },
  },
  faq: {
    title: "Frequently Asked Questions",
    accent: "Questions",
    items: [
      [
        "Can I take Food Safety Management on its own, without a barista course?",
        "Yes. It is a standalone 2-day certification and does not require enrollment in any barista course.",
      ],
      [
        "Who is this course meant for?",
        "Cafe and hospitality staff, cafe owners and managers, and anyone who needs a food safety compliance credential for work, with or without barista training.",
      ],
      [
        "Does the Barista Advance Professional course already cover this?",
        "It includes a food safety certification component within its 22 days. If you only need the food safety credential and not the full barista program, this standalone 2-day course is the simpler route.",
      ],
    ],
  },
  footer: {
    cta: { label: "Explore All Courses", href: "/courses" },
  },
};

