/**
 * Outbound email to the portfolio owner, via Resend or SMTP.
 *
 * Both always target the owner (config.owner); visitors never choose the
 * recipient, so the agent cannot be used to message third parties.
 * When credentials are missing the action runs in demo mode: it is logged,
 * not delivered, and the result says so.
 */
import nodemailer from "nodemailer";
import { config } from "../config.js";

let transporter;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: { user: config.smtp.user, pass: config.smtp.pass },
    });
  }
  return transporter;
}

const resendConfigured = () => Boolean(config.resend.apiKey);
const smtpConfigured = () => Boolean(config.smtp.host && config.smtp.user && config.smtp.pass);

export const emailConfigured = () => Boolean(config.owner.email && (resendConfigured() || smtpConfigured()));
export const emailProvider = () => (resendConfigured() ? "Resend" : smtpConfigured() ? "SMTP" : null);

async function sendViaResend({ subject, text, replyTo }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${config.resend.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: config.resend.from,
      to: [config.owner.email],
      subject,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(`Resend ${res.status}: ${body.message || "send failed"}`);
  }
}


const line = (label, value) => (value ? `${label}: ${value}\n` : "");

/** Email the owner on a visitor's behalf. Reply-To is the visitor. */
export async function emailOwner({ senderName, senderEmail, company, subject, message }) {
  const text =
    `New message via your portfolio AI agent\n\n` +
    line("From", senderName) +
    line("Email", senderEmail) +
    line("Company", company) +
    `\n${message}\n`;

  if (!emailConfigured()) {
    console.log("[demo] email not configured — would send:\n" + text);
    return { delivered: false, simulated: true };
  }

  // Reply-To is the visitor, so Arslan can just press Reply. Omitted for system records.
  const replyTo = senderEmail ? `"${senderName.replace(/"/g, "")}" <${senderEmail}>` : undefined;
  const fullSubject = `[Portfolio] ${subject}`;

  if (resendConfigured()) {
    await sendViaResend({ subject: fullSubject, text, replyTo });
  } else {
    await getTransporter().sendMail({
      from: `"Portfolio Agent" <${config.smtp.from}>`,
      to: config.owner.email,
      replyTo,
      subject: fullSubject,
      text,
    });
  }
  return { delivered: true, simulated: false };
}
