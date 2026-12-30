import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { WelcomeContainer } from "@/components/modules/firstRun/components/WelcomeContainer";
import { hrisFirstRunService } from "@/api/modules/firstRun/services";
import { companyAuthBrand } from "@/api/modules/companyAddress";

export async function generateMetadata() {
  const t = await getTranslations("firstRun");
  return { title: t("welcome.metaTitle") };
}

/**
 * An invited person's first screen, shown once: somebody already welcomed (or who skipped) goes to the product.
 * The company's name and logo are read here so the first frame shows them.
 */
export default async function WelcomePage() {
  const { setupNeeded, welcomeNeeded, impersonating } = await hrisFirstRunService.getFirstRunState();

  if (setupNeeded) redirect("/setup");
  // The welcome is the person's own: an actor impersonating them neither lands here nor may open it
  // by hand, or they could finish or skip it on the person's behalf.
  if (impersonating) redirect("/dashboard");
  if (!welcomeNeeded) redirect("/dashboard");

  const { brand } = await companyAuthBrand();
  const company = brand.kind === "company" ? { name: brand.name, logoUrl: brand.logoUrl ?? null } : { name: "", logoUrl: null };

  return <WelcomeContainer company={company} />;
}
