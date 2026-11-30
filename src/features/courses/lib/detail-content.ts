/**
 * @fileoverview Course detail page copy that is not stored on the course record.
 * @module features/courses/lib/detail-content
 */

/** Labels and FAQ shared by every course page. */
export const COURSE_DETAIL_CONTENT = {
  maxStudents: "Max 12 students",
  bestPrefix: "Best for:",
  photoPrefix: "Photo ·",
  photoSuffix: "in session",
  learnLead: "What you",
  learnAccent: "learn",
  planLead: "The",
  planAccent: "plan",
  feeEyebrow: "Course fee",
  feeOffSuffix: "off",
  feeRows: {
    duration: "Duration",
    batch: "Batch size",
    batchValue: "Max 12",
    next: "Next batch",
    nextValue: "Confirmed on WhatsApp",
    certificate: "Certificate",
    certificateValue: "DSCA, verifiable",
  },
  enroll: "Enroll now",
  note: "Job placement support included.",
  othersLead: "Other",
  othersAccent: "courses",
  faq: [
    ["Do I need prior experience?", "No. We start from the basics, so complete beginners are welcome."],
    ["What is included in the fee?", "All practical sessions on professional equipment, practice coffee and milk, learning material and your DSCA completion certificate."],
    ["Can I pay in installments?", "Ask our team. We can discuss options when you confirm your seat."],
  ],
} as const;
