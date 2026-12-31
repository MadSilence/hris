import { CLIENT_CORS, doorCompany, notFound, passThrough, readLimited } from "@/api/modules/oauth";
import { hrisOAuthService } from "@/api/modules/oauth/services";

/** A code, a verifier and an address. */
const MAX_FORM_BYTES = 16 * 1024;

/**
 * The token endpoint (RFC 6749 § 3.2): the form passes to Java as it came, with the
 * company named by the host. Bare by design: no session is read, and the answer — a
 * refusal included — is the OAuth protocol's, `no-store`.
 */
export async function POST(request: Request): Promise<Response> {
  const company = doorCompany(request.headers);
  if (!company) return notFound();
  const type = request.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("application/x-www-form-urlencoded")) {
    return new Response(JSON.stringify({ error: "invalid_request", error_description: "A form is expected" }), {
      status: 400,
      headers: { ...CLIENT_CORS, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
  const form = await readLimited(request, MAX_FORM_BYTES);
  if (form === null) return new Response(null, { status: 413, headers: CLIENT_CORS });
  return passThrough(await hrisOAuthService.token(company.subdomain, form), { "Cache-Control": "no-store", Pragma: "no-cache" });
}

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CLIENT_CORS });
}
