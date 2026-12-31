import { headers } from "next/headers";

import publicConfig from "@/config/publicConfig";
import { type HostKind, parseHost, requestHost } from "@/lib/companyAddress";
import { hrisCompanyAppearanceService } from "@/api/modules/company/modules/appearance/services";
import {
  DEFAULT_PUBLIC_COMPANY_APPEARANCE,
  type PublicCompanyAppearance,
} from "@/models/company/PublicCompanyAppearance";
import { perRequestCache } from "@/lib/perRequestCache";

/** Server-side only: which host this request came to — cached per request, so everything in one response agrees. */
export const currentHost = perRequestCache(async (): Promise<HostKind> =>
  parseHost(requestHost(await headers()), publicConfig.web.rootDomain),
);

/** The company this request was made to, or null on the root. */
export const currentCompanySubdomain = async (): Promise<string | null> => {
  const host = await currentHost();
  return host.kind === "company" ? host.subdomain : null;
};

/**
 * The login page's appearance for an address, read once per request so the accent in `<head>` and the texts in
 * `<body>` cannot straddle a save. Fails to the defaults on the server, so the first frame is never replaced.
 */
export const publicAppearanceFor = perRequestCache(async (subdomain: string): Promise<PublicCompanyAppearance> => {
  try {
    return await hrisCompanyAppearanceService.getPublicAppearance(subdomain);
  } catch {
    return DEFAULT_PUBLIC_COMPANY_APPEARANCE;
  }
});

/**
 * Whether a company holds this address — read from the public appearance, where an address nobody holds answers with
 * no name. **Null when the backend could not answer**: the caller then carries on rather than calling a real company
 * unknown.
 */
export const companyExists = perRequestCache(async (subdomain: string): Promise<boolean | null> => {
  try {
    return (await hrisCompanyAppearanceService.getPublicAppearance(subdomain)).name !== null;
  } catch {
    return null;
  }
});
