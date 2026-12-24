import { getTranslations } from "next-intl/server";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { companyAuthBrand } from "@/api/modules/companyAddress";
import { isRefusal } from "@/lib/errors/isRefusal";
import {
  JoinerDeadLink,
  JoinerLoadFailed,
  JoinerShell,
  JoinerTokenPage,
} from "@/components/modules/lifecycle/joiner";
import type { JoinerPage } from "@/models/lifecycle";

export async function generateMetadata() {
  const t = await getTranslations("joiner");
  return { title: t("page.metaTitle") };
}

type Props = { searchParams: Promise<{ token?: string }> };

/**
 * Where a joiner's link lands. No session: the token is the credential, resolved on the server so a dead link says so
 * instead of drawing a page. The company's page, not noddo's, and built for a phone first.
 */
export const dynamic = "force-dynamic";
export default async function JoiningPage({ searchParams }: Props) {
  const { token } = await searchParams;
  const { brand } = await companyAuthBrand();
  const companyName = brand.kind === "company" ? brand.name || null : null;
  const logoUrl = brand.kind === "company" ? brand.logoUrl : null;

  let page: JoinerPage | null = null;
  let dead = !token;
  if (token) {
    try {
      page = await hrisApiLifecycleService.preboardingView(token);
    } catch (error) {
      dead = isRefusal(error);
    }
  }

  if (token && page) return <JoinerTokenPage token={token} page={page} logoUrl={logoUrl} />;
  return (
    <JoinerShell companyName={companyName} logoUrl={logoUrl} corner={dead}>
      {dead ? <JoinerDeadLink companyName={companyName} /> : <JoinerLoadFailed />}
    </JoinerShell>
  );
}
