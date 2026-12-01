/**
 * @fileoverview Contact enquiry messages sent after Turnstile passes.
 * @module features/contact/lib/enquiry-mail
 */

import { CONTACT_FORM_CONTENT } from "@/features/contact/lib/form-content";
import { ENROL_COURSE_OPTIONS } from "@/features/home/lib/enrol-content";
import { sendMail } from "@/libs/mail";
import { SITE_CONTACT } from "@/libs/site";

/** Fields posted by the contact form. */
export type Enquiry = {
  name: string;
  email: string;
  phone: string;
  course: string;
  note: string;
};

const CONFIRMATION_SUBJECT = "We received your enquiry — DSCA";

/** Visitor confirmation is sent from the academy no-reply address. */
const CONFIRMATION_FROM = "Dhaka Specialty Coffee Academy <no-reply@dsca.com.bd>";

/**
 * Collapses header breaks so a visitor field cannot inject extra mail headers.
 *
 * @param value - Raw field.
 * @returns Single-line text.
 */
function oneLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

/**
 * Escapes text before it is placed in HTML.
 *
 * @param value - Raw field.
 * @returns Safe HTML text.
 */
function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Turns line breaks into `<br>` after escaping.
 *
 * @param value - Raw field.
 * @returns HTML fragment.
 */
function textToHtml(value: string): string {
  return escapeHtml(value).replaceAll("\n", "<br>");
}

/**
 * Course label shown in the form select.
 *
 * @param id - Posted course id.
 * @returns Select label, or the id when it is not a known choice.
 */
function courseLabel(id: string): string {
  return ENROL_COURSE_OPTIONS.find((option) => option.value === id)?.label ?? id;
}

/**
 * Renders labelled rows for the HTML body.
 *
 * @param pairs - Label and value.
 * @returns Table rows.
 */
function htmlRows(pairs: ReadonlyArray<readonly [string, string]>): string {
  return pairs
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 16px 8px 0;vertical-align:top;font-weight:700">${escapeHtml(label)}</td><td style="padding:8px 0;vertical-align:top">${textToHtml(value || "—")}</td></tr>`,
    )
    .join("");
}

/**
 * Plain-text twin of {@link htmlRows}.
 *
 * @param pairs - Label and value.
 * @returns Lines.
 */
function textRows(pairs: ReadonlyArray<readonly [string, string]>): string {
  return pairs.map(([label, value]) => `${label}: ${value || "—"}`).join("\n");
}

/**
 * Wraps a message in the academy colours.
 *
 * @param body - Inner HTML.
 * @returns Full HTML document fragment.
 */
function shell(body: string): string {
  return `<div style="margin:0;padding:32px 16px;background:#fbf6ec;color:#073b2b;font-family:Figtree,Segoe UI,sans-serif"><div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:24px;padding:32px">${body}</div></div>`;
}

/**
 * Sends the academy lead, then the visitor confirmation when an email was given.
 *
 * A failed confirmation still counts as success once the lead has been accepted,
 * so the visitor is not asked to submit again.
 *
 * @param enquiry - Validated contact form fields.
 * @returns Whether the lead reached the academy inbox.
 */
export async function sendEnquiryEmails(enquiry: Enquiry): Promise<boolean> {
  const academy = process.env.APP_EMAIL;
  if (!academy) {
    return false;
  }

  const course = courseLabel(enquiry.course);
  const email = enquiry.email || "—";
  const details: ReadonlyArray<readonly [string, string]> = [
    ["Name", enquiry.name],
    ["Email", email],
    ["Phone", enquiry.phone],
    ["Course", course],
    ["Note", enquiry.note],
  ];
  const received = CONTACT_FORM_CONTENT.successBody;

  const leadSent = await sendMail({
    to: academy,
    subject: `New contact enquiry — ${oneLine(enquiry.name)}`,
    replyTo: enquiry.email ? oneLine(enquiry.email) : undefined,
    text: `New contact enquiry\n\n${textRows(details)}`,
    html: shell(
      `<p style="margin:0 0 8px;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#0a7a4b">DSCA</p><h1 style="margin:0 0 16px;font-size:24px;line-height:1.2">New contact enquiry</h1><table style="border-collapse:collapse;font-size:16px;line-height:1.45">${htmlRows(details)}</table>`,
    ),
  });

  if (!leadSent || !enquiry.email) {
    return leadSent;
  }

  const confirmationDetails: ReadonlyArray<readonly [string, string]> = [
    ["Name", enquiry.name],
    ["Phone", enquiry.phone],
    ["Course", course],
    ["Note", enquiry.note],
  ];

  await sendMail({
    to: enquiry.email,
    from: CONFIRMATION_FROM,
    subject: CONFIRMATION_SUBJECT,
    replyTo: academy,
    text: `${received}\n\n${textRows(confirmationDetails)}\n\nPhone: ${SITE_CONTACT.phoneDisplay}\nAddress: ${SITE_CONTACT.address}`,
    html: shell(
      `<p style="margin:0 0 8px;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#0a7a4b">Dhaka Specialty Coffee Academy</p><h1 style="margin:0 0 16px;font-size:24px;line-height:1.2">We received your request</h1><p style="margin:0 0 24px;font-size:17px;line-height:1.5">${escapeHtml(received)}</p><table style="border-collapse:collapse;font-size:16px;line-height:1.45">${htmlRows(confirmationDetails)}</table><p style="margin:24px 0 0;font-size:15px;line-height:1.5">${escapeHtml(SITE_CONTACT.phoneDisplay)}<br>${escapeHtml(SITE_CONTACT.address)}</p>`,
    ),
  });

  return true;
}
