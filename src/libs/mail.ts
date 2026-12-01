/**
 * @fileoverview Transactional mail. Brevo is tried first. Gmail sends when Brevo rejects the login.
 * @module libs/mail
 */

import { createTransport } from "nodemailer";

/** One outbound message. `from` defaults to `APP_EMAIL`. */
export type OutboundMail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** Visible From address. Defaults to `APP_EMAIL`. */
  from?: string;
};

/**
 * Sends one message through Brevo, then through Gmail if Brevo rejects it.
 *
 * Missing SMTP settings return false. A rejected send returns false and does
 * not include the server error, which can echo credentials.
 *
 * @param message - Recipient, subject, and bodies.
 * @returns Whether a relay accepted the message.
 */
export async function sendMail(message: OutboundMail): Promise<boolean> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  const from = message.from ?? process.env.APP_EMAIL;

  if (!host || !Number.isInteger(port) || !user || !pass || !from) {
    return false;
  }

  if (pass.startsWith("xkeysib-")) {
    const apiOk = await sendViaBrevoApi(message, from, pass);
    if (apiOk) {
      return true;
    }
    return sendViaGmail(message, from);
  }

  const transport = createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  try {
    await transport.sendMail({
      from,
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
      replyTo: message.replyTo,
    });
    return true;
  } catch {
    return sendViaGmail(message, from);
  }
}

/**
 * Sends through Brevo's HTTP API. An API key cannot log in over SMTP, which
 * returned 535 Authentication failed.
 *
 * @param message - Recipient, subject, and bodies.
 * @param from - Visible From address.
 * @param apiKey - Brevo API key.
 * @returns Whether Brevo accepted the message.
 */
async function sendViaBrevoApi(
  message: OutboundMail,
  from: string,
  apiKey: string,
): Promise<boolean> {
  const named = from.match(/^(.*?)<([^>]+)>\s*$/);
  const email = (named?.[2] ?? from).trim();
  const name = named?.[1]?.trim().replace(/^"|"$/g, "");
  const sender = name ? { email, name } : { email };
  const body: Record<string, unknown> = {
    sender,
    to: [{ email: message.to }],
    subject: message.subject,
    htmlContent: message.html,
    textContent: message.text,
  };
  if (message.replyTo) {
    body.replyTo = { email: message.replyTo };
  }

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Delivers through Gmail when Brevo rejects the SMTP login.
 *
 * @param message - Recipient, subject, and bodies.
 * @param from - Visible From address. Gmail still signs in as `APP_EMAIL`.
 * @returns Whether Gmail accepted the message.
 */
async function sendViaGmail(message: OutboundMail, from: string): Promise<boolean> {
  const user = process.env.APP_EMAIL;
  const pass = process.env.APP_PASSWORD;
  if (!user || !pass) {
    return false;
  }

  const transport = createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: { user, pass },
  });

  try {
    await transport.sendMail({
      from,
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
      replyTo: message.replyTo,
    });
    return true;
  } catch {
    return false;
  }
}
