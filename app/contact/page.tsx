import type { Metadata } from "next";

import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <main className="contact-page">
      <p className="eyebrow">Contact</p>
      <h1>Ask about the work</h1>
      <p>For enquiries about a piece, commissions, or anything else, leave a message below.</p>
      <ContactForm />
    </main>
  );
}
