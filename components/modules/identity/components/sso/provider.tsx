"use client";

import { useTranslations } from "next-intl";
import { KeyIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import type { IdentityConnectionDTO } from "@/api/modules/identity/dto";

type Provider = NonNullable<IdentityConnectionDTO["provider"]>;

const NAMES: Partial<Record<Provider, { full: string; short: string }>> = {
  OKTA: { full: "Okta", short: "Okta" }, // i18n-exempt: brand name
  ENTRA: { full: "Microsoft Entra ID", short: "Microsoft" }, // i18n-exempt: brand name
  GOOGLE_WORKSPACE: { full: "Google Workspace", short: "Google" }, // i18n-exempt: brand name
  MICROSOFT_365: { full: "Microsoft 365", short: "Microsoft" }, // i18n-exempt: brand name
};

export const PROTOCOL_NAME = { OIDC: "OpenID Connect", SAML: "SAML 2.0" } as const; // i18n-exempt: protocol names

const LOGO: Partial<Record<Provider, string>> = {
  OKTA: "okta",
  ENTRA: "microsoft",
  GOOGLE_WORKSPACE: "google",
  MICROSOFT_365: "microsoft",
};

/** The provider's names: `full` on its own line, `short` inside a sentence and on the login page's button. */
export const useProviderNames = () => {
  const t = useTranslations("settings");
  return (provider: Provider | null, buttonName?: string | null) =>
    (provider && NAMES[provider]) ?? {
      full: buttonName || t("identity.provider.unnamed"),
      short: buttonName || t("identity.provider.unnamedShort"),
    };
};

/** The provider's own mark; a key for one we do not know by name. */
export const ProviderLogo: React.FC<{ provider: Provider | null; size: number }> = ({ provider, size }) => {
  const logo = provider && LOGO[provider];
  return logo ? (
    // eslint-disable-next-line @next/next/no-img-element -- a fixed brand mark, served as is
    <img src={`/brand/providers/${logo}.png`} alt="" width={size} height={size} className="shrink-0" />
  ) : (
    <Icon icon={KeyIcon} width={size} height={size} className="text-secondary" />
  );
};
