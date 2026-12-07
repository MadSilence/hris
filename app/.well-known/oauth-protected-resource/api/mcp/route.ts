import { CLIENT_CORS, doorCompany, notFound, passThrough } from "@/api/modules/oauth";
import { hrisOAuthService } from "@/api/modules/oauth/services";

/**
 * RFC 9728: the protected resource `/api/mcp`, at the path the RFC derives from it, and the authorization server that
 * issues its tokens. `/api/mcp`'s 401 names this address.
 */
export async function GET(request: Request): Promise<Response> {
  const company = doorCompany(request.headers);
  if (!company) return notFound();
  return passThrough(await hrisOAuthService.resourceMetadata(company.subdomain));
}

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CLIENT_CORS });
}
