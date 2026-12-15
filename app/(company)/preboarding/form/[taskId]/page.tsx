import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { companyAuthBrand } from "@/api/modules/companyAddress";
import { JoinerFormPage } from "@/components/modules/lifecycle/preboarding/JoinerFormPage";

export async function generateMetadata() {
  const t = await getTranslations("formsFill");
  return { title: t("joiner.title") };
}

type Props = { params: Promise<{ taskId: string }>; searchParams: Promise<{ token?: string }> };

/**
 * A new joiner answers one of their forms, opened from their preboarding page with its token: no account, no code.
 * A token that no longer resolves — replaced by a newer link, or the preboarding over — goes to the tasks page, which
 * says why in the preboarding's own words.
 */
export const dynamic = "force-dynamic";
export default async function JoinerFormRoutePage({ params, searchParams }: Props) {
  const { taskId } = await params;
  const { token } = await searchParams;
  const tasks = token ? `/preboarding?token=${encodeURIComponent(token)}` : "/preboarding";
  if (!token) redirect(tasks);
  const { brand } = await companyAuthBrand();
  // Redirect outside the failure handler: it works by throwing.
  const joiner = await hrisApiLifecycleService.preboardingForm(token, taskId).catch(() => null);
  if (!joiner) redirect(tasks);
  const companyName = brand.kind === "company" ? brand.name : null;
  const logoUrl = brand.kind === "company" ? brand.logoUrl : null;
  return <JoinerFormPage token={token} taskId={taskId} joiner={joiner} brand={{ companyName: joiner.companyName ?? companyName, logoUrl }} />;
}
