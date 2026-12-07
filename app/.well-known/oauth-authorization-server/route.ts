import { CLIENT_CORS, doorCompany, notFound, passThrough } from "@/api/modules/oauth";
import { hrisOAuthService } from "@/api/modules/oauth/services";

/** RFC 8414: the company's authorization server, on its own address (INTEGRATION_FOUNDATION_PLAN.md 1.1). */
export async function GET(request: Request): Promise<Response> {
  const company = doorCompany(request.headers);
  if (!company) return notFound();
  return passThrough(await hrisOAuthService.serverMetadata(company.subdomain));
}

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CLIENT_CORS });
}
