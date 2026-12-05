"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import { MONITORING_TUNNEL, sentryOptions, type MonitoringConfig } from "@/lib/monitoring";

/**
 * The browser's side of Sentry (P10, HARDENING_PLAN 7.10). The root layout renders it with the server's config, so the
 * DSN is read at run time, not baked into the bundle. It starts once, after the first render: an error before
 * hydration is not seen — the server's side (`instrumentation.ts`) sees the server's.
 *
 * Events go through this host (`MONITORING_TUNNEL`), never to Sentry directly. Errors only: no tracing, no replay.
 */
export function SentryBrowser({ config }: { config: MonitoringConfig }) {
  useEffect(() => {
    if (!config.dsn || Sentry.isInitialized()) return;
    Sentry.init({ ...sentryOptions(config), tunnel: MONITORING_TUNNEL });
  }, [config]);
  return null;
}
