/**
 * Outbound actions: email and phone call to the portfolio owner.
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

export const emailConfigured = () =>
  Boolean(config.smtp.host && config.smtp.user && config.smtp.pass && config.owner.email);

export const callConfigured = () =>
  Boolean(config.twilio.accountSid && config.twilio.authToken && config.twilio.from && config.owner.phone);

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

  await getTransporter().sendMail({
    from: `"Portfolio Agent" <${config.smtp.from}>`,
    to: config.owner.email,
    replyTo: `"${senderName.replace(/"/g, "")}" <${senderEmail}>`,
    subject: `[Portfolio] ${subject}`,
    text,
  });
  return { delivered: true, simulated: false };
}

const xmlEscape = (s) =>
  String(s).replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c]);

/** Read a phone number digit by digit so text-to-speech doesn't say "nine billion…". */
const speakDigits = (num) => num.replace(/\D/g, "").split("").join(" ");

/** Phone the owner and read out the visitor's callback request. */
export async function callOwner({ callerName, callbackNumber, company, reason, preferredTime }) {
  const spoken =
    `Hello ${config.owner.name}, this is your portfolio agent with a callback request. ` +
    `${callerName}${company ? ` from ${company}` : ""} would like to speak with you about: ${reason}. ` +
    (preferredTime ? `Preferred time: ${preferredTime}. ` : "") +
    `Their number is ${speakDigits(callbackNumber)}.`;

  // Also email the details so there is a written record of the request.
  const emailRecord = emailOwner({
    senderName: callerName,
    senderEmail: config.smtp.from || "no-reply@example.com",
    company,
    subject: `Callback request from ${callerName}`,
    message: `${callerName} asked for a call back.\nNumber: ${callbackNumber}\n${line("Preferred time", preferredTime)}Reason: ${reason}`,
  }).catch((err) => console.error("[notify] callback email failed:", err.message));

  if (!callConfigured()) {
    console.log("[demo] calls not configured — would say:\n" + spoken);
    await emailRecord;
    return { delivered: false, simulated: true };
  }

  const say = `<Say voice="Polly.Joanna">${xmlEscape(spoken)}</Say>`;
  const twiml = `<Response>${say}<Pause length="1"/><Say voice="Polly.Joanna">Repeating.</Say>${say}</Response>`;
  const { accountSid, authToken, from } = config.twilio;

  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Calls.json`, {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${accountSid}:${authToken}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ To: config.owner.phone, From: from, Twiml: twiml }),
  });
  await emailRecord;
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(`Twilio ${res.status}: ${body.message || "call failed"}`);
  }
  return { delivered: true, simulated: false };
}
