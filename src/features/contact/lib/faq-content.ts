/**
 * @fileoverview Short answers before enrolment.
 * @module features/contact/lib/faq-content
 */

/** Two questions from the landing brief, plus pages that already exist. */
export const CONTACT_FAQ_CONTENT = {
  title: "Questions People Ask Before They Enroll",
  items: [
    ["Do I need experience?", "No. Courses start from basic coffee knowledge and build to job-ready skills."],
    ["How do I verify a DSCA certificate?", "Use the Verify Certificate page on this site."],
  ],
  links: [
    { label: "Courses", href: "/courses" },
    { label: "Gallery", href: "/gallery" },
    { label: "Verify Certificate", href: "/certificate" },
  ],
} as const;
