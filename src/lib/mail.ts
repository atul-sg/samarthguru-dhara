/**
 * E-mails the site's form submissions (contact, program registration, newsletter) to the team.
 * Sends through the Gmail API when GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET and GMAIL_REFRESH_TOKEN are set
 * (the same send-only Google account the CRM uses), otherwise over SMTP (SMTP_HOST, SMTP_PORT,
 * SMTP_SECURE, SMTP_USER, SMTP_PASS). MAIL_FROM is the sender; FORMS_MAIL_TO the recipient
 * (default info@oshodhara.org.in).
 */
import "server-only";
import nodemailer from "nodemailer";

const TO = process.env.FORMS_MAIL_TO || "info@oshodhara.org.in";

const gmailReady = () => !!(process.env.GMAIL_CLIENT_ID && process.env.GMAIL_CLIENT_SECRET && process.env.GMAIL_REFRESH_TOKEN);

/** Builds the full message with nodemailer, then hands it to the Gmail API's messages.send. */
async function sendViaGmail(mail: nodemailer.SendMailOptions) {
  const tok = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GMAIL_CLIENT_ID!,
      client_secret: process.env.GMAIL_CLIENT_SECRET!,
      refresh_token: process.env.GMAIL_REFRESH_TOKEN!,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });
  const t = (await tok.json().catch(() => ({}))) as { access_token?: string; error?: string };
  if (!tok.ok || !t.access_token) throw new Error(`Gmail token refresh failed: ${t.error || tok.status}`);

  const built = await nodemailer.createTransport({ streamTransport: true, buffer: true, newline: "unix" }).sendMail(mail);
  const raw = (built.message as Buffer).toString("base64url");
  const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${t.access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ raw }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Gmail send failed: ${res.status} ${(await res.text()).slice(0, 200)}`);
}

let transport: nodemailer.Transporter | null = null;
function smtp() {
  if (!process.env.SMTP_HOST) throw new Error("Neither Gmail API nor SMTP_HOST is configured, so form e-mails cannot be sent.");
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
  const mail = { from: process.env.MAIL_FROM || process.env.SMTP_USER, to: TO, replyTo: replyTo || undefined, subject, text, html };
  if (gmailReady()) await sendViaGmail(mail);
  else await smtp().sendMail(mail);
}
