import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { CompanySetupContainer } from "@/components/modules/firstRun/components/CompanySetupContainer";
import { hrisFirstRunService } from "@/api/modules/firstRun/services";
import { hrisApiCompanyService } from "@/api/modules/company/services/hrisCompanyService";

export async function generateMetadata() {
  const t = await getTranslations("firstRun");
  return { title: t("setup.metaTitle") };
}

/**
 * The owner's first screen. Guarded on the server: a company already set up must not be offered seeding again. The
 * name is read here rather than from the client provider, so the heading is not rewritten a moment later.
 */
export default async function SetupPage() {
  const { setupNeeded } = await hrisFirstRunService.getFirstRunState();
  if (!setupNeeded) redirect("/dashboard");

  let companyName: string | null = null;
  try {
    companyName = (await hrisApiCompanyService.getCompany()).name ?? null;
  } catch {
    // A heading without a name still works; a setup screen that failed to render does not.
  }

  return <CompanySetupContainer companyName={companyName} />;
}
