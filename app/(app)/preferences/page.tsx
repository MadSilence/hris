import { getTranslations } from "next-intl/server";
import { PreferencesSheet } from "@/components/modules/preferences";
import type { ProviderReturn } from "@/components/modules/identity/components";
import { ssoService } from "@/api/modules/sso";
import { currentCompanySubdomain } from "@/api/modules/companyAddress";

export async function generateMetadata() {
  const t = await getTranslations("navigation");
  return { title: t("preferences.title") };
}

/** Everything a person sets about themselves, in one place; `/inbox/preferences` redirects here. */
type Props = { searchParams: Promise<{ sso?: string; provider?: string; inUse?: string }> };

export default async function PreferencesPage({ searchParams }: Props) {
  const { sso: ssoResult, provider, inUse } = await searchParams;
  // Back from Google or Microsoft (`/api/auth/provider/finish`): connected, or the one sentence saying why not.
  const returned: ProviderReturn = provider === "connected" ? "connected" : provider === "confirmed" ? "confirmed"
    : inUse === "1" ? "inUse" : provider === "GOOGLE" || provider === "MICROSOFT" ? "failed" : null;
  const subdomain = await currentCompanySubdomain();
  const sso = subdomain ? await ssoService.publicSso(subdomain) : null;
  return (
    <PreferencesSheet
      returned={returned}
      sso={sso && sso.mode !== "OFF" ? { provider: sso.provider, connected: ssoResult === "connected" } : null}
    />
  );
}
