import { CLIENT_CORS, doorCompany, notFound, passThrough } from "@/api/modules/oauth";
import { hrisOAuthService } from "@/api/modules/oauth/services";

/**
 * RFC 9728 at the bare well-known path, for a client that does not append the resource's path; the same document as
 * `oauth-protected-resource/api/mcp`, which is the one `/api/mcp`'s 401 names.
 */
export async function GET(request: Request): Promise<Response> {
  const company = doorCompany(request.headers);
  if (!company) return notFound();
  return passThrough(await hrisOAuthService.resourceMetadata(company.subdomain));
}

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CLIENT_CORS });
}
