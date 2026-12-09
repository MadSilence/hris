"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import { MONITORING_TUNNEL, sentryOptions, type MonitoringConfig } from "@/lib/monitoring";

/**
 * The browser's side of Sentry. The DSN comes from the server's config at run time, not the bundle. Starts after the
 * first render, so an error before hydration is not seen here. Events go through this host (`MONITORING_TUNNEL`),
 * never to Sentry directly. Errors only: no tracing, no replay.
 */
export function SentryBrowser({ config }: { config: MonitoringConfig }) {
  useEffect(() => {
    if (!config.dsn || Sentry.isInitialized()) return;
    Sentry.init({ ...sentryOptions(config), tunnel: MONITORING_TUNNEL });
  }, [config]);
  return null;
}
