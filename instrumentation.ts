import * as Sentry from "@sentry/nextjs";
import { monitoringConfigFromEnv, sentryOptions } from "@/lib/monitoring";

/**
 * The server side of Sentry: Next calls `register` once at startup. Only on Node (`proxy.ts` runs there too since
 * Next 16) and only with a DSN. The browser's side is `components/providers/SentryBrowser`.
 *
 * A dev page reloading about once a second is a stale Turbopack cache in `.next-dev`, not this SDK.
 */
export async function register() {
  const config = monitoringConfigFromEnv();
  if (process.env.NEXT_RUNTIME === "nodejs" && config.dsn) {
    Sentry.init(sentryOptions(config));
  }
}

/** A render, a route handler or a server action that threw — Next hands it here, Sentry records it (off: a no-op). */
export const onRequestError = Sentry.captureRequestError;
