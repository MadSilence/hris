import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { companyExists, currentCompanySubdomain } from "@/api/modules/companyAddress";

/**
 * On an address no company holds, the browser goes to the root's `/login/unknown` (via the middleware — a redirect to
 * the root's origin would be made relative). When the backend cannot answer, the page renders as usual: an outage must
 * not send a real company's people away.
 */
export const dynamic = "force-dynamic";

export default async function CompanyLoginLayout({ children }: { children: ReactNode }) {
  const subdomain = await currentCompanySubdomain();
  if (subdomain && (await companyExists(subdomain)) === false) {
    redirect(`/login/unknown?${new URLSearchParams({ address: subdomain }).toString()}`);
  }
  return children;
}
