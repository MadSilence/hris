"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/desact/button";
import { FormError } from "@/components/feedback/FormError";
import { ActionStatus } from "@/components/models/ActionStatus";
import { AuthAlert, AuthHeading, AuthSplit, ProviderMark, type AuthBrand } from "@/components/modules/auth/layout";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { APP_HOME } from "@/lib/companyAddress";
import { messageForError } from "@/lib/errors/errorMessages";
import { showActionError } from "@/lib/errors/errorToast";
import { declineConnectOfferAction } from "../actions/personalSignInActions";
import { SHARED_PROVIDER_NAME, type SharedProvider } from "@/models/identity";


/**
 * The offer after a forgotten password: connect the account the company uses, or keep the password. Either answer
 * ends in Home; a provider that failed brings the person back here to try again.
 */
export function ConnectOffer({
  brand,
  providers,
  failure = null,
}: {
  brand: AuthBrand;
  providers: SharedProvider[];
  failure?: { provider: SharedProvider; inUse: boolean } | null;
}) {
  const t = useTranslations("auth.connectOffer");
  const { internalApiClient } = useAppDataContext();
  const [busy, setBusy] = React.useState<SharedProvider | "keep" | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const connect = async (provider: SharedProvider) => {
    setBusy(provider);
    setError(null);
    try {
      const res = await internalApiClient.post<{ redirectUrl: string }>("/auth/provider/person", {
        purpose: "CONNECT",
        provider,
        returnTo: APP_HOME,
        backTo: window.location.pathname,
      });
      window.location.assign(res.redirectUrl);
    } catch (e) {
      setError(messageForError(e));
      setBusy(null);
    }
  };

  const keep = async () => {
    setBusy("keep");
    const res = await declineConnectOfferAction();
    if (res.status !== ActionStatus.SUCCESS) {
      showActionError(res);
      setBusy(null);
      return;
    }
    window.location.assign(APP_HOME);
  };

  const only = providers.length === 1 ? providers[0] : null;

  return (
    <AuthSplit brand={brand} still>
      <AuthHeading title={t("title")} lead={only ? t("leadOne", { provider: SHARED_PROVIDER_NAME[only] }) : t("lead")} />
      {failure && !error && (
        <AuthAlert>{t(failure.inUse ? "inUse" : "failed", { provider: SHARED_PROVIDER_NAME[failure.provider] })}</AuthAlert>
      )}
      <div className="flex flex-col gap-3">
        {providers.map((provider) => (
          <button
            key={provider}
            type="button"
            onClick={() => void connect(provider)}
            disabled={busy !== null}
            aria-busy={busy === provider || undefined}
            className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-control border border-field bg-card px-4.5 text-card-title font-medium text-primary hover:border-strong hover:bg-subtle active:bg-mist"
          >
            <ProviderMark provider={provider} />
            {t("connect", { provider: SHARED_PROVIDER_NAME[provider] })}
          </button>
        ))}
      </div>
      <FormError message={error} />
      <Button type="button" variant="link" className="self-center" onClick={() => void keep()} disabled={busy !== null}>
        {t("keep")}
      </Button>
    </AuthSplit>
  );
}
