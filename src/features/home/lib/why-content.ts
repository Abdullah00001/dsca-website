/**
 * @fileoverview Home “Why DSCA” showcase journey copy + slides.
 * @module features/home/lib/why-content
 */

/** One slide in the ORYZO-style center-focus track. */
export type WhyItem = {
  /** Stable id. */
  id: string;
  /** Short tag in the caption bar. */
  tag: string;
  /** Title overlaid / caption line. */
  title: string;
  /** Supporting caption text. */
  blurb: string;
  /** Portrait image under `/public`. */
  image: string;
};

/**
 * Why DSCA showcase content (centered hero copy → strip → carousel).
 */
export const WHY_CONTENT = {
  eyebrow: "Why DSCA?",
  title: "Benefits",
  supportLines: [
    "With certification, accreditation,",
    "and job placement support.",
  ],
  cta: { label: "Explore courses", href: "/courses" },
  items: [
    {
      id: "equipment",
      tag: "Hands-On Training",
      title: "Real commercial equipment",
      blurb: "Train on commercial-grade machines from day one.",
      image: "/assets/academy/3.webp",
    },
    {
      id: "batch",
      tag: "Professional Equipment",
      title: "Twelve students, never more",
      blurb: "Dedicated instructor time and honest feedback every session.",
      image: "/assets/courses/22_days.webp",
    },
    {
      id: "iso",
      tag: "Max 12 Students Per Batch",
      title: "ISO 9001:2015 Certified Training",
      blurb: "A structured curriculum and consistent training you can measure.",
      image: "/assets/academy/6.webp",
    },
    {
      id: "trainers",
      tag: "Job Placement Support",
      title: "Practicing professionals",
      blurb: "Learn from people who work with coffee every day.",
      image: "/assets/courses/10_days.webp",
    },
    {
      id: "jobs",
      tag: "ISO Certified Academy",
      title: "Job placement support",
      blurb: "CV guidance and referrals across Dhaka's café network.",
      image: "/assets/courses/15_days.webp",
    },
    {
      id: "cert",
      tag: "Portfolio Video for Students",
      title: "A certificate you can verify",
      blurb: "Every DSCA completion certificate can be checked online.",
      image: "/assets/academy/5.webp",
    },
  ] satisfies readonly WhyItem[],
} as const;
