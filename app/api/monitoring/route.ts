import { NextResponse } from "next/server";
import { forwardEnvelope, MAX_ENVELOPE_BYTES, monitoringConfigFromEnv } from "@/lib/monitoring";
import { readUpTo } from "@/lib/readUpTo";

/**
 * The browser's Sentry events, passed on to Sentry (`lib/monitoring/tunnel.ts` says what is
 * checked). A bespoke route, like `health`: no session — an error on the sign-in page is worth as much as one inside
 * the app — and no `apiRequestWrapper`, which would shape a refusal for a person, not for an SDK.
 */
export async function POST(request: Request) {
  const envelope = await readUpTo(request, MAX_ENVELOPE_BYTES);
  if (envelope === null) return new NextResponse(null, { status: 413 });
  const result = await forwardEnvelope(envelope, monitoringConfigFromEnv().dsn);
  return new NextResponse(null, { status: result });
}
