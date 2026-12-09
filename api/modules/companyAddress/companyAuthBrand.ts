import "server-only";

import type { AuthBrand } from "@/components/modules/auth/layout";
import { currentCompanySubdomain, publicAppearanceFor } from "./currentCompanyAddress";

/**
 * What a company's login screens paint on their pane: name, logo, background and the logo's colours, through the same
 * cached read as the page's accent, so nothing repaints. An address no company holds falls back to the address itself
 * as the name.
 */
export async function companyAuthBrand(): Promise<{ brand: AuthBrand; subdomain: string | null }> {
  const subdomain = await currentCompanySubdomain();
  const appearance = subdomain ? await publicAppearanceFor(subdomain) : null;
  return {
    subdomain,
    brand: {
      kind: "company",
      name: appearance?.name ?? subdomain ?? "",
      logoUrl: appearance?.logoUrl ?? null,
      background: appearance?.background ?? "COLOR",
      logoColors: appearance?.logoColors ?? [],
    },
  };
}
