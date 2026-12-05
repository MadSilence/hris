import * as Sentry from "@sentry/nextjs";
import { monitoringConfigFromEnv, sentryOptions } from "@/lib/monitoring";

/**
 * The server side of Sentry (P10, HARDENING_PLAN 7.10): Next calls `register` once when the server starts. Only on
 * Node — `proxy.ts` runs there too since Next 16 — and only with a DSN, so a laptop and the tests send nothing.
 * The browser's side is `components/providers/SentryBrowser`.
 *
 * The same under `next dev`: a page that reloaded about once a second there was blamed on this SDK on 2026-12-05 and
 * turned out to be a stale Turbopack cache in `.next-dev` (the dev server and `next build` share the folder); with a
 * DSN and a clean cache the dev server is quiet.
 */
export async function register() {
  const config = monitoringConfigFromEnv();
  if (process.env.NEXT_RUNTIME === "nodejs" && config.dsn) {
    Sentry.init(sentryOptions(config));
  }
}

/** A render, a route handler or a server action that threw — Next hands it here, Sentry records it (off: a no-op). */
export const onRequestError = Sentry.captureRequestError;
