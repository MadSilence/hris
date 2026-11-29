import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import publicConfig from "@/config/publicConfig";
import { ACCESS_COOKIE } from "@/config/security/sessionCookieNames";
import { backendTunnelHeaders } from "@/config/backendTunnel";

const BASE_URL =
  process.env.BACKEND_URL ||
  (() => {
    const issuer = new URL(publicConfig.auth.issuerUri);
    return issuer.origin;
  })();

/**
 * A file for a note being written (N06), passed through as it comes: the browser sends it with progress
 * (`internalApiClient.upload`), which a server action cannot report. Deliberately bare, like the documents upload — a
 * streamed multipart body (hris/CLAUDE.md § "Guard"); Java checks the right and the 25 MB limit.
 */
export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const token = (await cookies()).get(ACCESS_COOKIE)?.value ?? "";
  const formData = await req.formData();
  const response = await fetch(`${BASE_URL}/users/${id}/notes/files`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      // TEMPORARY — the ngrok tunnel; remove with config/backendTunnel.ts.
      ...backendTunnelHeaders(),
    },
    body: formData,
    cache: "no-store",
  });
  return new Response(response.body, {
    status: response.status,
    headers: { "Content-Type": response.headers.get("content-type") ?? "application/json" },
  });
}
