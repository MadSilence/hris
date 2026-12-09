import { cookies } from "next/headers";

import { hrisCompanyAppearanceService } from "@/api/modules/company/modules/appearance/services";
import { currentCompanySubdomain, publicAppearanceFor } from "@/api/modules/companyAddress";
import { ACCESS_COOKIE } from "@/config/security/sessionCookieNames";

/**
 * The workspace's accent, read on the server so the first frame wears it (on the client it would flash the default).
 * Fails silently: a colour is never worth an error screen.
 */
export async function workspaceAccent(): Promise<string | null> {
  const cookieStore = await cookies();

  if (cookieStore.get(ACCESS_COOKIE)?.value) {
    try {
      return (await hrisCompanyAppearanceService.getAppearance()).accent;
    } catch {
      // A session the backend refused: a company's own address can still answer below.
    }
  }

  const subdomain = await currentCompanySubdomain();
  if (!subdomain) return null;

  return (await publicAppearanceFor(subdomain)).accent;
}
