"use client";

import { useState, type FormEvent } from "react";

export function ContactForm() {
  const [status, setStatus] = useState("idle");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    setStatus("sending");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fields)),
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error("Message not sent");
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="contact-form" onSubmit={send}>
      <fieldset disabled={status === "sending"}>
        <legend className="sr-only">Send Lara a message</legend>
        <label htmlFor="contact-name">Name</label>
        <input id="contact-name" name="name" autoComplete="name" maxLength={100} required />
        <label htmlFor="contact-email">Email</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required />
        <label htmlFor="contact-message">Message</label>
        <textarea id="contact-message" name="message" rows={6} maxLength={5000} required />
        <div className="contact-trap" aria-hidden="true">
          <label htmlFor="contact-website">Leave this field empty</label>
          <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <button className="button" type="submit">
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
      </fieldset>
      <p className="form-status" role={status === "error" ? "alert" : "status"}>
        {status === "sent" && "Thank you — your message has been sent."}
        {status === "error" && "Your message couldn’t be sent. Please try again. Your details are still here."}
      </p>
      <noscript>Please enable JavaScript to send a message.</noscript>
    </form>
  );
}
