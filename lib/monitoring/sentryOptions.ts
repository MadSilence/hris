import { scrubEvent } from "./scrubEvent";

/**
 * Errors to Sentry, EU region (P10, HARDENING_PLAN 7.10). Read on the server at run time — one image for staging and
 * production (`Dockerfile`) — and handed to the browser through `getPublicEnv`, never a `NEXT_PUBLIC_` variable.
 * No DSN, no Sentry: locally, in tests, and on any environment not given one.
 */
export type MonitoringConfig = {
  /** The web project's DSN; empty when monitoring is off. A DSN is not a secret — it only lets one send events. */
  dsn: string;
  environment: string;
  release: string;
};

export const monitoringConfigFromEnv = (): MonitoringConfig => ({
  dsn: process.env.SENTRY_DSN ?? "",
  environment: process.env.SENTRY_ENVIRONMENT || "local",
  release: process.env.SENTRY_RELEASE ?? "",
});

/**
 * Where the browser sends its events: this host, which passes them on (`app/api/monitoring`). The browser talks only
 * to its own host (`lib/security/contentSecurityPolicy.ts`, `connect-src 'self'`), and a blocker that drops
 * `sentry.io` does not drop us.
 */
export const MONITORING_TUNNEL = "/api/monitoring";

/** What both sides set: errors only — no tracing, no session replay — and nothing personal. */
export const sentryOptions = (config: MonitoringConfig) => ({
  dsn: config.dsn,
  environment: config.environment,
  release: config.release || undefined,
  sendDefaultPii: false,
  tracesSampleRate: 0,
  beforeSend: scrubEvent,
});
