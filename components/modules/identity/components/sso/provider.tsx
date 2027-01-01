"use client";

import { useTranslations } from "next-intl";
import { KeyIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { knownProvider, type CompanyProvider } from "@/models/identity";

export const PROTOCOL_NAME = { OIDC: "OpenID Connect", SAML: "SAML 2.0" } as const; // i18n-exempt: protocol names

/** The provider's names: `full` on its own line, `short` inside a sentence and on the login page's button. */
export const useProviderNames = () => {
  const t = useTranslations("settings");
  return (provider: CompanyProvider | null, buttonName?: string | null): { full: string; short: string } =>
    knownProvider(provider) ?? {
      full: buttonName || t("identity.provider.unnamed"),
      short: buttonName || t("identity.provider.unnamedShort"),
    };
};

/** The provider's own mark; a key for one we do not know by name. */
export const ProviderLogo: React.FC<{ provider: string | null; size: number }> = ({ provider, size }) => {
  const logo = knownProvider(provider)?.logo;
  return logo ? (
    // eslint-disable-next-line @next/next/no-img-element -- a fixed brand mark, served as is
    <img src={`/brand/providers/${logo}.png`} alt="" width={size} height={size} className="shrink-0" />
  ) : (
    <Icon icon={KeyIcon} width={size} height={size} className="text-secondary" />
  );
};
