import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { companyAuthBrand } from "@/api/modules/companyAddress";
import { JoinerFormPage, joinerHref } from "@/components/modules/lifecycle/joiner";

export async function generateMetadata() {
  const t = await getTranslations("formsFill");
  return { title: t("joiner.title") };
}

type Props = { params: Promise<{ taskId: string }>; searchParams: Promise<{ token?: string }> };

/**
 * A new joiner answers one of their forms, opened from their link page with its token: no account, no code.
 * A token that no longer resolves — replaced by a newer link, or the onboarding over — goes to the link page, which
 * says why in its own words.
 */
export const dynamic = "force-dynamic";
export default async function JoinerFormRoutePage({ params, searchParams }: Props) {
  const { taskId } = await params;
  const { token } = await searchParams;
  const tasks = token ? joinerHref.page(token) : "/joining";
  if (!token) redirect(tasks);
  const { brand } = await companyAuthBrand();
  // Redirect outside the failure handler: it works by throwing.
  const joiner = await hrisApiLifecycleService.preboardingForm(token, taskId).catch(() => null);
  if (!joiner) redirect(tasks);
  const companyName = brand.kind === "company" ? brand.name : null;
  const logoUrl = brand.kind === "company" ? brand.logoUrl : null;
  return <JoinerFormPage token={token} taskId={taskId} joiner={joiner} brand={{ companyName: joiner.companyName ?? companyName, logoUrl }} />;
}
