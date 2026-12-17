/**
 * @fileoverview DSCA Barista Starter Pack detail document.
 * @module features/courses/lib/details/starter
 */

import type { CourseDetail } from "@/features/courses/types/course-detail";

/** Detail document for `/courses/starter`. */
export const STARTER_COURSE_DETAIL: CourseDetail = {
  slug: "starter",
  meta: {
    title: "DSCA Barista Starter Pack (15 Days) | Dhaka Beginner-to-Pro Bundle",
    description:
      "Combine Intermediate and Professional training in one 15-day bundle. Save on fees and train with no gap, at ISO-certified DSCA, Farmgate.",
  },
  hero: {
    crumbs: [
      { label: "Home", href: "/" },
      { label: "Courses", href: "/courses" },
      { label: "DSCA Barista Starter Pack" },
    ],
    title: "DSCA Barista Starter Pack: Beginner to Professional in One 15-Day Bundle",
    accent: "15-Day Bundle",
    body: "DSCA's best-value bundle combines the Intermediate and Professional levels into one seamless 15-day program. If you already know you want the full skill set, you save on fees and build skills continuously, with no gap between levels.",
    enroll: { label: "Enroll Now", href: "/contact" },
  },
  glance: {
    title: "At a Glance",
    accent: "Glance",
    facts: [
      { label: "Duration", value: "15 days" },
      { label: "Level", value: "Beginner to Professional bundle" },
      { label: "Price", value: "৳17,000", compareAt: "৳28,333" },
      { label: "Batch size", value: "6 students/batch" },
      { label: "Batch starts", value: "Confirmed on WhatsApp" },
    ],
  },
  quote: {
    text: "Bangladesh's coffee imports rose from 264 tonnes in 2012 to 1,745 tonnes in 2022, a compound annual growth rate of roughly 20 percent, based on the import figures reported by Prothom Alo (2023). That is durable, multi-year demand growth, not a short-lived trend, and it is exactly the kind of market worth training for in full rather than in half-measures.",
  },
  audience: {
    title: "Who This Course Is For",
    accent: "For",
    body: "Anyone who already knows they want the complete barista skillset and would rather book once, save money, and train without a scheduling gap between levels.",
  },
  learn: {
    title: "What You'll Learn",
    accent: "Learn",
    items: [
      "Everything in Barista Intermediate: espresso basics, milk steaming, barista workflow",
      "Everything in Barista Professional: extraction theory, latte art basics, cafe operations",
      "Delivered as one continuous 15-day program, not two separate bookings",
    ],
  },
  certification: {
    title: "One continuous path from beginner to certified barista",
    accent: "certified barista",
    body: "The 15-day Starter Pack takes you from Intermediate to Professional without a gap, so your training toward SCA certification stays in one continuous run. One booking, one ISO 9001:2015 standard and the same small-batch format throughout.",
    image: "/assets/cert.jpg",
    imageAlt: "DSCA ISO 9001:2015 quality management certificate",
    cta: { label: "Become a SCA-certified Barista", href: "/contact" },
  },
  why: {
    title: "Why This Course at DSCA",
    accent: "DSCA",
    body: "Priced below booking Intermediate and Professional separately, continuous training with no re-enrollment gap, and the same ISO 9001:2015 standard and small-batch format throughout both levels.",
    benefits: [
      "A combined price below booking Intermediate and Professional separately.",
      "One continuous 15-day program, with no re-enrollment and no scheduling gap between levels.",
      "Built for complete beginners: it starts at the fundamentals and finishes at job-ready.",
      "The same ISO 9001:2015 standard and small-batch format across both levels.",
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
    price: "৳17,000",
    compareAt: "৳28,333",
    cta: { label: "Enroll Now", href: "/contact" },
  },
  faq: {
    title: "Frequently Asked Questions",
    accent: "Questions",
    items: [
      [
        "Is the Starter Pack cheaper than booking Intermediate and Professional separately?",
        "Yes. The Starter Pack bundles both levels at a combined price below what the two courses would cost booked individually. Confirm the current figures on the Courses page before enrolling.",
      ],
      [
        "Is there a break between the Intermediate and Professional portions?",
        "No. The Starter Pack is delivered as one continuous 15-day program, so you move from Intermediate into Professional without a scheduling gap.",
      ],
      [
        "Who should choose the Starter Pack over booking one course at a time?",
        "Anyone confident they want the full barista skillset from the start. If you are not sure yet, starting with the 3-day Intermediate course alone is a lower-commitment option.",
      ],
    ],
  },
  footer: {
    cta: { label: "Explore All Courses", href: "/courses" },
  },
};

