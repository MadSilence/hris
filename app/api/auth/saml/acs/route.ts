import { type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { finishSignIn, ssoFailed, ssoService } from "@/api/modules/sso";
import publicConfig from "@/config/publicConfig";
import { SSO_STATE_COOKIE, TRUSTED_DEVICE_COOKIE } from "@/config/security/sessionCookieNames";
import { companyOfRequest, requestOrigin } from "@/lib/companyAddress";

/**
 * The SAML Assertion Consumer Service: the IdP's cross-site POST. Java checks `InResponseTo` against its own record of
 * the request, and the cookie against the browser that made it.
 */
export const POST = async (req: NextRequest) => {
  const company = companyOfRequest(req.headers);
  const origin = requestOrigin(req.headers, publicConfig.web);
  if (!company) return ssoFailed(origin);
  try {
    const form = await req.formData();
    const samlResponse = form.get("SAMLResponse");
    if (typeof samlResponse !== "string") return ssoFailed(origin);
    const store = await cookies();
    const result = await ssoService.samlAcs({
      subdomain: company,
      samlResponse,
      stateCookie: store.get(SSO_STATE_COOKIE)?.value ?? null,
      trustedDevice: store.get(TRUSTED_DEVICE_COOKIE)?.value ?? null,
    });
    return finishSignIn(origin, company, result);
  } catch {
    return ssoFailed(origin);
  }
};
