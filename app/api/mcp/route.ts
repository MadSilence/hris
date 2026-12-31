import { CLIENT_CORS, doorCompany, doorsHere, notFound, openMcpDoor } from "@/api/modules/oauth";

/**
 * `/api/mcp` — the MCP door of a company. Bare by design: it reads no cookie, only
 * a Bearer token issued for this resource, which passes to Java as the person's. The company is the host.
 */
export async function POST(request: Request): Promise<Response> {
  const company = doorCompany(request.headers);
  if (!company) return notFound();
  // No Origin check: the door reads no cookie, so a page on another origin has nothing of the visitor's to use — the
  // Bearer is the credential (the transport spec's DNS-rebinding rule is about a server on the caller's own machine).
  return openMcpDoor(request, company.origin);
}

/** Stateless: no stream to open and no session to end. */
export function GET(): Response {
  if (!doorsHere()) return notFound();
  return new Response(null, { status: 405, headers: { ...CLIENT_CORS, Allow: "POST, OPTIONS" } });
}

export function DELETE(): Response {
  if (!doorsHere()) return notFound();
  return new Response(null, { status: 405, headers: { ...CLIENT_CORS, Allow: "POST, OPTIONS" } });
}

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CLIENT_CORS });
}
