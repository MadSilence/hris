import type { ErrorEvent } from "@sentry/nextjs";
import { forwardEnvelope, MAX_ENVELOPE_BYTES, scrubEvent, scrubText, scrubUrl } from "@/lib/monitoring";

const TOKEN = "q3Zt8x_Fh2Lk-9wPn4RbYc7Vd1Ms6Ge0Ja5Ou8Ti2Xk"; // gitleaks:allow — a made-up token, the input the scrubber must remove
const ID = "0b7c6f0e-2a41-4d55-9a0a-6c1f3e2d9b11";
const DSN = "https://abc123@o42.ingest.de.sentry.io/4507";

describe("scrubbing what goes to Sentry", () => {
  it("takes a token out of a path and keeps an id", () => {
    expect(scrubText(`/sign/${TOKEN}/documents/${ID}`)).toBe(`/sign/[token]/documents/${ID}`);
  });

  it("takes an email address out", () => {
    expect(scrubText("No user anna.berg+hr@acme.example")).toBe("No user [email]");
  });

  it("leaves ordinary words and short codes alone", () => {
    expect(scrubText("TypeError: cannot read 'name' of undefined (SAL00020)")).toBe(
      "TypeError: cannot read 'name' of undefined (SAL00020)",
    );
  });

  it("drops a query string — People's filters name people", () => {
    expect(scrubUrl("https://acme.noddo.live/organization/people?f=name:Anna#top")).toBe(
      "https://acme.noddo.live/organization/people",
    );
  });

  it("keeps of an event only what finds the bug", () => {
    const event = {
      type: undefined,
      user: { email: "anna@acme.example", ip_address: "203.0.113.7" },
      message: `Failed for anna@acme.example on /invite/${TOKEN}`,
      request: {
        url: `https://acme.noddo.live/invite/${TOKEN}?next=/x`,
        query_string: "next=/x",
        cookies: { hris_session: "secret" },
        data: { password: "hunter2" },
        headers: { Authorization: "Bearer x", "User-Agent": "Mozilla/5.0", Referer: `https://acme.noddo.live/a?f=${TOKEN}` },
      },
      exception: { values: [{ type: "Error", value: `fetch /sign/${TOKEN} failed` }] },
      breadcrumbs: [{ category: "navigation", data: { from: "/people?f=Anna", to: `/sign/${TOKEN}` } }],
    } as unknown as ErrorEvent;

    const out = scrubEvent(event);

    expect(out.user).toBeUndefined();
    expect(out.message).toBe("Failed for [email] on /invite/[token]");
    expect(out.request?.url).toBe("https://acme.noddo.live/invite/[token]");
    expect(out.request?.query_string).toBeUndefined();
    expect(out.request?.cookies).toBeUndefined();
    expect(out.request?.data).toBeUndefined();
    expect(out.request?.headers).toEqual({ "User-Agent": "Mozilla/5.0", Referer: "https://acme.noddo.live/a" });
    expect(out.exception?.values?.[0]?.value).toBe("fetch /sign/[token] failed");
    expect(out.breadcrumbs?.[0]?.data).toEqual({ from: "/people", to: "/sign/[token]" });
  });
});

describe("the tunnel to Sentry", () => {
  const envelope = (dsn: string) => `${JSON.stringify({ dsn, sent_at: "2026-12-05T10:00:00Z" })}\n{"type":"event"}\n{}`;
  const ok = () => jest.fn().mockResolvedValue({ ok: true });

  it("passes our envelope to the ingest host our DSN names", async () => {
    const send = ok();
    expect(await forwardEnvelope(envelope(DSN), DSN, send)).toBe(200);
    expect(send).toHaveBeenCalledWith(
      "https://o42.ingest.de.sentry.io/api/4507/envelope/",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("is not an open relay: another DSN goes nowhere", async () => {
    const send = ok();
    expect(await forwardEnvelope(envelope("https://evil@attacker.example/1"), DSN, send)).toBe(400);
    expect(await forwardEnvelope(envelope("https://other@o42.ingest.de.sentry.io/9999"), DSN, send)).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it("answers 404 while monitoring is off", async () => {
    const send = ok();
    expect(await forwardEnvelope(envelope(DSN), "", send)).toBe(404);
    expect(send).not.toHaveBeenCalled();
  });

  it("refuses what is not an envelope, and what is too large", async () => {
    const send = ok();
    expect(await forwardEnvelope("not json\n{}", DSN, send)).toBe(400);
    expect(await forwardEnvelope(envelope(DSN) + "x".repeat(MAX_ENVELOPE_BYTES), DSN, send)).toBe(413);
    expect(send).not.toHaveBeenCalled();
  });

  it("answers 502 when Sentry cannot be reached", async () => {
    const send = jest.fn().mockRejectedValue(new Error("ECONNREFUSED"));
    expect(await forwardEnvelope(envelope(DSN), DSN, send)).toBe(502);
  });
});
