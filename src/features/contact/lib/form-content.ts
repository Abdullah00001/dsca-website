/**
 * @fileoverview Contact form labels. Fields stay the enquiry form already on this page.
 * @module features/contact/lib/form-content
 */

import { COURSES } from "@/libs/catalog";

/** Course choices, plus “Not sure yet”. */
export const CONTACT_COURSE_OPTIONS = [
  ...COURSES.map((course) => ({
    value: course.id,
    label: `${course.n} · ${course.p}`,
  })),
  { value: "unsure", label: "Not sure yet" },
] as const;

/** Enquiry form. The heading is the brief's “Send the Form”. */
export const CONTACT_FORM_CONTENT = {
  title: "Send the Form",
  fields: {
    name: { id: "contact-name", label: "Full Name" },
    phone: { id: "contact-phone", label: "WhatsApp / Phone Number" },
    email: { id: "contact-email", label: "Email Address" },
    course: { id: "contact-course", label: "Select Your Course" },
    note: { id: "contact-note", label: "Anything you'd like us to know? (Optional)" },
  },
  submitLabel: "Send the Form",
  sendingLabel: "Sending",
  successTitle: "Thank you",
  successBody: "We received your request. Our team will contact you with the next batch date.",
  captchaError: "Please complete the captcha.",
  captchaLoadError: "Captcha failed to load. Refresh and try again.",
  genericError: "Something went wrong.",
} as const;
