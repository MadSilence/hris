import { NextResponse } from "next/server";
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";

export const dynamic = "force-dynamic";

const LIVENESS = "/actuator/health/liveness";

/** Up when the product is: this app answers and reaches a server that is alive. */
export async function GET() {
  const alive = await hrisApiClient.raw(LIVENESS, { method: "GET", timeoutMs: 5_000 }).then((r) => r.ok, () => false);
  return alive ? new NextResponse("OK") : new NextResponse("The server does not answer", { status: 503 });
}
