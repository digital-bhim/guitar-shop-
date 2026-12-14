"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, LoaderCircle } from "lucide-react";

export function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form.entries())),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Your message could not be sent.");
      formElement.reset();
      setSent(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Your message could not be sent.");
    } finally {
      setSubmitting(false);
    }
  }

  return <form className="contact-card" onSubmit={submit}><span className="eyebrow">Send an inquiry</span><h2 style={{fontSize:"2rem",margin:"8px 0 25px"}}>Send a message</h2>{sent && <div className="success" role="status"><CheckCircle2 size={18}/> Your message was sent. A confirmation is on its way to your email.</div>}{error && <div className="checkout-error" role="alert">{error}</div>}<div className="field"><label htmlFor="name">NAME *</label><input id="name" name="name" autoComplete="name" maxLength={100} required/></div><div className="field"><label htmlFor="email">EMAIL *</label><input id="email" name="email" type="email" autoComplete="email" maxLength={180} required/></div><div className="field"><label htmlFor="phone">PHONE</label><input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={40}/></div><div className="field"><label htmlFor="subject">SUBJECT *</label><input id="subject" name="subject" maxLength={160} required/></div><div className="field"><label htmlFor="message">MESSAGE *</label><textarea id="message" name="message" rows={5} maxLength={3000} required/></div><button className="btn" type="submit" disabled={submitting}>{submitting ? <><LoaderCircle className="spin" size={18}/> Sending…</> : "Send message"}</button></form>;
}
