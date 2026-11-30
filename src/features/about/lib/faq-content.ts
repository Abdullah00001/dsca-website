/**
 * @fileoverview About FAQ copy.
 * @module features/about/lib/faq-content
 */

/** Questions shown on the About page and in its FAQ schema. */
export const ABOUT_FAQ_CONTENT = {
  eyebrow: "FAQ",
  titleLead: "Questions students ask",
  titleAccent: "before they join",
  items: [
    ["Is DSCA an ISO certified barista training institute?", "Yes. DSCA is ISO 9001:2015 certified, which covers how we structure our curriculum, deliver our classes and track student outcomes."],
    ["Do I need experience before joining?", "No. Our Intermediate and Starter Pack courses are built for complete beginners. If you already work in a café, the Professional and Advance Professional courses will take you further."],
    ["Where is DSCA located?", "We are at House 34/A, Indira Road, Farmgate, Dhaka-1215. Students from Dhanmondi, Tejgaon, Mohammadpur and across Dhaka attend our classes."],
    ["Will I get a certificate?", "Yes. Every course ends with a DSCA completion certificate."],
    ["Do you help graduates find work?", "Yes. Our career support team offers CV guidance and referrals within our network of café employers."],
    ["How big are the classes?", "We keep batches small so every student gets individual attention from the instructor."],
    ["How do I enroll?", "Use the enrollment form on our homepage, request a free callback, or visit the academy in Farmgate."],
  ],
} as const;
