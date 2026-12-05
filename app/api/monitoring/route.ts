import { NextResponse } from "next/server";
import { forwardEnvelope, monitoringConfigFromEnv } from "@/lib/monitoring";

/**
 * The browser's Sentry events, passed on to Sentry (P10, HARDENING_PLAN 7.10; `lib/monitoring/tunnel.ts` says what is
 * checked). A bespoke route, like `health`: no session — an error on the sign-in page is worth as much as one inside
 * the app — and no `apiRequestWrapper`, which would shape a refusal for a person, not for an SDK.
 */
export async function POST(request: Request) {
  const result = await forwardEnvelope(await request.text(), monitoringConfigFromEnv().dsn);
  return new NextResponse(null, { status: result });
}
