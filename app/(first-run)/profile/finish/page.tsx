import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { FinishProfileContainer } from "@/components/modules/firstRun/components/FinishProfileContainer";
import { hrisFirstRunService } from "@/api/modules/firstRun/services";
import { companyAuthBrand } from "@/api/modules/companyAddress";

export async function generateMetadata() {
  const t = await getTranslations("firstRun");
  return { title: t("finishProfile.title") };
}

/**
 * *Finish your profile*, outside the app frame like the welcome, and guarded as it is: setup first, then the welcome;
 * an impersonating actor goes to the product — the fields are the person's own.
 */
export default async function FinishProfilePage() {
  const { setupNeeded, welcomeNeeded, impersonating } = await hrisFirstRunService.getFirstRunState();

  if (setupNeeded) redirect("/setup");
  if (impersonating) redirect("/dashboard");
  if (welcomeNeeded) redirect("/welcome");

  const { brand } = await companyAuthBrand();
  const company = brand.kind === "company" ? { name: brand.name, logoUrl: brand.logoUrl ?? null } : { name: "", logoUrl: null };

  return <FinishProfileContainer company={company} />;
}
