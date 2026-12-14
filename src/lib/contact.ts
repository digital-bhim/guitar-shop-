import "server-only";

import nodemailer from "nodemailer";

export type ContactMessage = { name: string; email: string; phone: string; subject: string; message: string };
export class ContactInputError extends Error {}

function requiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function clean(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character] ?? character);
}

export function validateContactMessage(input: Partial<ContactMessage>): ContactMessage {
  const data = {
    name: clean(input.name, 100),
    email: clean(input.email, 180).toLowerCase(),
    phone: clean(input.phone, 40),
    subject: clean(input.subject, 160),
    message: clean(input.message, 3000),
  };
  if (!data.name || !data.email || !data.subject || !data.message) throw new ContactInputError("Please complete all required fields.");
  if (!/^\S+@\S+\.\S+$/.test(data.email)) throw new ContactInputError("Please enter a valid email address.");
  return data;
}

export async function sendContactMessage(data: ContactMessage) {
  const user = requiredEnv("GMAIL_USER");
  const storeEmail = requiredEnv("STORE_EMAIL");
  const transporter = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass: requiredEnv("GMAIL_APP_PASSWORD").replaceAll(" ", "") } });
  const from = `"Nepal Guitar House" <${user}>`;
  const messageHtml = escapeHtml(data.message).replaceAll("\n", "<br>");
  await Promise.all([
    transporter.sendMail({
      from,
      to: storeEmail,
      replyTo: data.email,
      subject: `Website inquiry: ${data.subject}`,
      text: `${data.name} (${data.email}${data.phone ? `, ${data.phone}` : ""}) wrote:\n\n${data.message}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto"><div style="background:#171717;color:#fff;padding:24px;border-top:4px solid #d4a24c"><strong style="color:#d4a24c;letter-spacing:1px">NEPAL GUITAR HOUSE</strong><h1 style="margin-bottom:0">New website inquiry</h1></div><div style="padding:28px;border:1px solid #eee"><p><strong>From:</strong> ${escapeHtml(data.name)}<br><strong>Email:</strong> ${escapeHtml(data.email)}${data.phone ? `<br><strong>Phone:</strong> ${escapeHtml(data.phone)}` : ""}</p><p><strong>Subject:</strong> ${escapeHtml(data.subject)}</p><p style="line-height:1.7">${messageHtml}</p></div></div>`,
    }),
    transporter.sendMail({
      from,
      to: data.email,
      replyTo: storeEmail,
      subject: "We received your message",
      text: `Hi ${data.name},\n\nWe received your message about “${data.subject}”. Our team will reply as soon as possible.\n\nNepal Guitar House`,
      html: `<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto"><div style="background:#171717;color:#fff;padding:24px;border-top:4px solid #d4a24c"><strong style="color:#d4a24c;letter-spacing:1px">NEPAL GUITAR HOUSE</strong><h1 style="margin-bottom:0">Message received</h1></div><div style="padding:28px;border:1px solid #eee"><p style="line-height:1.7">Hi ${escapeHtml(data.name)},</p><p style="line-height:1.7">We received your message about <strong>${escapeHtml(data.subject)}</strong>. Our team will reply as soon as possible.</p></div></div>`,
    }),
  ]);
}
