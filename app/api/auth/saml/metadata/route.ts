import { type NextRequest } from "next/server";
import { ssoService } from "@/api/modules/sso";
import { companyOfRequest } from "@/lib/companyAddress";

/** Our SAML entity descriptor for this company — the address the IdP's setup screen asks for. */
export const GET = async (req: NextRequest) => {
  const company = companyOfRequest(req.headers);
  if (!company) return new Response("Not found", { status: 404 });
  const upstream = await ssoService.samlMetadata(company);
  return new Response(await upstream.text(), { headers: { "Content-Type": "application/samlmetadata+xml" } });
};
