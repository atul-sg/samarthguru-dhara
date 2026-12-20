/**
 * E-mails the site's form submissions (contact, program registration, newsletter) to the team.
 * Configure with SMTP_HOST, SMTP_PORT, SMTP_SECURE ("true" for port 465), SMTP_USER, SMTP_PASS,
 * MAIL_FROM and FORMS_MAIL_TO (default info@oshodhara.org.in).
 */
import "server-only";
import nodemailer from "nodemailer";

const TO = process.env.FORMS_MAIL_TO || "info@oshodhara.org.in";

let transport: nodemailer.Transporter | null = null;
function smtp() {
  if (!process.env.SMTP_HOST) throw new Error("SMTP_HOST is not set, so form e-mails cannot be sent.");
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true" || process.env.SMTP_PORT === "465",
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || "" } : undefined,
  });
  return transport;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Sends one submission as a two-column table, with Reply-To set to the visitor when they gave an email. */
export async function sendFormMail(subject: string, fields: [string, string][], replyTo?: string) {
  const rows = fields.filter(([, v]) => v);
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");
  const html =
    `<h2 style="font-family:sans-serif;color:#2D7A47">${esc(subject)}</h2>` +
    `<table cellpadding="6" style="font-family:sans-serif;border-collapse:collapse">` +
    rows
      .map(([k, v]) => `<tr><th align="left" style="border:1px solid #ddd;background:#f6f6f6">${esc(k)}</th><td style="border:1px solid #ddd;white-space:pre-wrap">${esc(v)}</td></tr>`)
      .join("") +
    `</table><p style="font-family:sans-serif;color:#777;font-size:12px">Sent from the samarthgurudhara.org website.</p>`;
  await smtp().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: TO,
    replyTo: replyTo || undefined,
    subject,
    text,
    html,
  });
}
