import CompanyAddressStep from "@/components/modules/companyAddress/components/CompanyAddressStep";
import publicConfig from "@/config/publicConfig";
import { normalizeCompanyAddress } from "@/lib/companyAddress";

/**
 * `<root>/login/unknown?address=…`: "Log in to your company" with the address typed in and "We can’t find that
 * company…" under it. A company's login sends the browser here rather than drawing a form for a company that does not
 * exist.
 */
export const dynamic = "force-dynamic";

export default async function UnknownCompanyPage({ searchParams }: { searchParams: Promise<{ address?: string }> }) {
  const { address } = await searchParams;
  return <CompanyAddressStep web={publicConfig.web} remembered={null} unknown={normalizeCompanyAddress(address) || null} />;
}
