import { afterEach, describe, expect, it, vi } from "vitest";

import { onRequest } from "../functions/api/contact";

const env = {
  RESEND_API_KEY: "re_test",
  CONTACT_FROM_EMAIL: "Lara <contact@larashley.com>",
  CONTACT_TO_EMAIL: "lara@example.com",
};
const details = { name: "Alex", email: "alex@example.com", message: "Is the blue vase available?" };

function request(body: unknown = details, headers: Record<string, string> = {}) {
  return new Request("https://larashley.com/api/contact", {
    method: "POST",
    headers: { Origin: "https://larashley.com", "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

afterEach(() => vi.unstubAllGlobals());

describe("contact email", () => {
  it("sends plain text to the configured recipient with the visitor as reply-to", async () => {
    const send = vi.fn().mockResolvedValue(Response.json({ id: "email-id" }));
    vi.stubGlobal("fetch", send);
    const response = await onRequest({ request: request({ ...details, to: "attacker@example.com" }), env });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    const [url, options] = send.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(options.headers.Authorization).toBe("Bearer re_test");
    expect(JSON.parse(options.body)).toEqual({
      from: env.CONTACT_FROM_EMAIL,
      to: [env.CONTACT_TO_EMAIL],
      reply_to: details.email,
      subject: "New enquiry — Lara Ashley Ceramics",
      text: `Name: Alex\nEmail: alex@example.com\n\n${details.message}`,
    });
  });

  it.each([
    null, [], { ...details, name: " " }, { ...details, name: "a".repeat(101) },
    { ...details, name: "Alex\nBcc: other@example.com" },
    { ...details, email: "invalid" }, { ...details, email: "alex@example.com\nBcc: x@y.com" },
    { ...details, message: " " }, { ...details, message: "a".repeat(5001) },
  ])("rejects invalid details without sending: %j", async (body) => {
    const send = vi.fn();
    vi.stubGlobal("fetch", send);
    expect((await onRequest({ request: request(body), env })).status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it("rejects cross-origin submissions and unexpected content types", async () => {
    expect((await onRequest({ request: request(details, { Origin: "https://other.com" }), env })).status).toBe(403);
    expect((await onRequest({ request: request(details, { "Content-Type": "text/plain" }), env })).status).toBe(415);
    expect((await onRequest({ request: new Request("https://larashley.com/api/contact"), env })).status).toBe(405);
  });

  it("rejects oversized bodies and malformed JSON", async () => {
    expect((await onRequest({ request: request({ ...details, message: "a".repeat(33000) }), env })).status).toBe(413);
    const malformed = new Request("https://larashley.com/api/contact", {
      method: "POST", headers: { Origin: "https://larashley.com", "Content-Type": "application/json" }, body: "{",
    });
    expect((await onRequest({ request: malformed, env })).status).toBe(400);
  });

  it("silently discards honeypot submissions", async () => {
    const send = vi.fn();
    vi.stubGlobal("fetch", send);
    expect(await (await onRequest({ request: request({ ...details, website: "spam" }), env })).json()).toEqual({ ok: true });
    expect(send).not.toHaveBeenCalled();
  });

  it("fails safely when secrets are missing", async () => {
    const send = vi.fn();
    vi.stubGlobal("fetch", send);
    expect((await onRequest({ request: request(), env: {} })).status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });

  it("returns an error for provider failures without exposing provider details", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ error: "private detail" }, { status: 429 })));
    const response = await onRequest({ request: request(), env });
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "Message could not be sent" });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network unavailable")));
    expect((await onRequest({ request: request(), env })).status).toBe(502);
  });
});
