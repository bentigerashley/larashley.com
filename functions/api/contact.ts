type ContactEnv = {
  RESEND_API_KEY?: string;
  CONTACT_FROM_EMAIL?: string;
  CONTACT_TO_EMAIL?: string;
};

export async function onRequest({ request, env }: { request: Request; env: ContactEnv }) {
  const reply = (body: object, status = 200) =>
    Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
  }
  if (request.headers.get("Origin") !== new URL(request.url).origin) {
    return reply({ error: "Invalid origin" }, 403);
  }
  if (request.headers.get("Content-Type")?.split(";")[0].trim() !== "application/json") {
    return reply({ error: "Expected JSON" }, 415);
  }

  let body;
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply({ error: "Missing message" }, 400);
    const decoder = new TextDecoder();
    let json = "";
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 32768) {
        await reader.cancel();
        return reply({ error: "Message too large" }, 413);
      }
      json += decoder.decode(value, { stream: true });
    }
    body = JSON.parse(json + decoder.decode());
  } catch {
    return reply({ error: "Invalid message" }, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return reply({ error: "Invalid message" }, 400);
  }
  // shortcut: a honeypot catches basic spam; add Turnstile if automated submissions become a problem.
  if (typeof body.website === "string" && body.website.trim()) return reply({ ok: true });
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (
    !name || name.length > 100 || /[\r\n]/.test(name) ||
    email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ||
    !message || message.length > 5000
  ) {
    return reply({ error: "Provide your name, a valid email, and a message" }, 400);
  }
  if (!env.RESEND_API_KEY || !env.CONTACT_FROM_EMAIL || !env.CONTACT_TO_EMAIL) {
    return reply({ error: "Contact form is not configured" }, 503);
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM_EMAIL,
        to: [env.CONTACT_TO_EMAIL],
        reply_to: email,
        subject: "New enquiry — Lara Ashley Ceramics",
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return reply({ error: "Message could not be sent" }, 502);
    return reply({ ok: true });
  } catch {
    return reply({ error: "Message could not be sent" }, 502);
  }
}
