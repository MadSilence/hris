"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import type { IdentityConnectionDTO } from "@/api/modules/identity/dto";
import { FormError } from "@/components/feedback/FormError";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { SettingsSheet } from "@/components/ui/SettingsSheet";
import { cn } from "@/lib/cn";
import { messageForError } from "@/lib/errors/errorMessages";
import { explain } from "@/lib/feedback/explainToast";
import { ConnectionForm } from "./ConnectionForm";
import { ProviderLogo } from "./provider";
import type { SharedProvider } from "@/models/identity";

const SSO_TAB = "/settings/tech/login-and-sso?tab=sso";

/**
 * Nothing connected yet: pick a provider. Google and Microsoft connect by leaving for their page — an account of the
 * organisation pins it — and the way back opens this tab again.
 */
export const ConnectCards: React.FC<{ c: IdentityConnectionDTO }> = ({ c }) => {
  const t = useTranslations("settings");
  const { internalApiClient } = useAppDataContext();
  // Back without a connection: the address names the provider that refused.
  const refused = useSearchParams()?.get("provider");
  const [other, setOther] = React.useState(false);
  const [leaving, setLeaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(
    refused === "GOOGLE" || refused === "MICROSOFT" ? t("identity.connect.failed", { provider: refused }) : null,
  );
  const locked = !c.mayChangeProvider;

  const leaveFor = async (provider: SharedProvider) => {
    setOther(false);
    setLeaving(true);
    setError(null);
    try {
      const res = await internalApiClient.post<{ redirectUrl: string }>("/auth/provider/person", {
        purpose: "DOMAIN_CONNECT",
        provider,
        returnTo: SSO_TAB,
      });
      window.location.assign(res.redirectUrl);
    } catch (e) {
      setError(messageForError(e));
      setLeaving(false);
    }
  };

  const press = (run: () => void) => () => {
    if (locked) explain(t("identity.cards.ownerOnly"));
    else if (!leaving) run();
  };

  return (
    <SettingsSheet className="px-[34px] pt-10 pb-9">
      <h2 className="text-center text-dialog-title text-primary">{t("identity.cards.title")}</h2>
      <p className="mt-1.5 text-center text-body text-secondary">{t("identity.cards.lead")}</p>
      <div className="mt-6 grid gap-4 @min-[720px]/page:grid-cols-3">
        {c.domainProviders.includes("GOOGLE") && (
          <ProviderCard
            logo={<ProviderLogo provider="GOOGLE_WORKSPACE" size={24} />}
            name={t("identity.cards.google")}
            hint={t("identity.cards.googleHint")}
            onPress={press(() => void leaveFor("GOOGLE"))}
          />
        )}
        {c.domainProviders.includes("MICROSOFT") && (
          <ProviderCard
            logo={<ProviderLogo provider="MICROSOFT_365" size={24} />}
            name={t("identity.cards.microsoft")}
            hint={t("identity.cards.microsoftHint")}
            onPress={press(() => void leaveFor("MICROSOFT"))}
          />
        )}
        <ProviderCard
          logo={<ProviderLogo provider="OTHER" size={24} />}
          name={t("identity.cards.other")}
          hint={t("identity.cards.otherHint")}
          open={other}
          onPress={press(() => {
            setError(null);
            setOther(true);
          })}
        />
      </div>
      <FormError message={error} />
      {other && (
        <div className="mt-6 border-t border-divider pt-6">
          <ConnectionForm c={c} onClose={() => setOther(false)} />
        </div>
      )}
    </SettingsSheet>
  );
};

const ProviderCard: React.FC<{
  logo: React.ReactNode;
  name: string;
  hint: string;
  /** Its form is open under the cards. */
  open?: boolean;
  onPress: () => void;
}> = ({ logo, name, hint, open, onPress }) => (
  <button
    type="button"
    aria-expanded={open}
    onClick={onPress}
    className={cn(
      "flex min-h-[168px] cursor-pointer flex-col items-start gap-1.5 rounded-panel border p-5 text-left outline-none focus-visible:shadow-focus",
      open ? "border-accent" : "border-divider hover:bg-subtle",
    )}
  >
    <span className="mb-2.5 flex size-11 items-center justify-center rounded-popover bg-subtle">{logo}</span>
    <span className="font-heading text-settings-search font-semibold text-primary">{name}</span>
    <span className="text-label font-normal text-secondary">{hint}</span>
  </button>
);
