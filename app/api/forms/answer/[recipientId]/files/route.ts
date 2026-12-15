import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import publicConfig from "@/config/publicConfig";
import { ACCESS_COOKIE } from "@/config/security/sessionCookieNames";

const BASE_URL =
  process.env.BACKEND_URL ||
  (() => {
    const issuer = new URL(publicConfig.auth.issuerUri);
    return issuer.origin;
  })();

/**
 * A file given as an answer, passed through as it comes so the browser can show progress. Deliberately bare, like the
 * documents upload — a streamed multipart body; Java checks that the form is the answerer's, the type and the size.
 */
export async function POST(req: NextRequest, context: { params: Promise<{ recipientId: string }> }) {
  const { recipientId } = await context.params;
  const token = (await cookies()).get(ACCESS_COOKIE)?.value ?? "";
  const formData = await req.formData();
  const response = await fetch(`${BASE_URL}/forms/answer/${recipientId}/files`, {
    method: "POST",
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: formData,
    cache: "no-store",
  });
  return new Response(response.body, {
    status: response.status,
    headers: { "Content-Type": response.headers.get("content-type") ?? "application/json" },
  });
}
