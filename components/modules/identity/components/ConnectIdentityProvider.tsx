"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { toast } from "sonner";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { messageForError } from "@/lib/errors/errorMessages";
import { withStepUp } from "@/components/modules/mfa/stepUp";

/** The provider as the messages choose between them (`{provider, select, …}`); anything else is "other". */
const providerArg = (provider: string | null): string =>
  provider === "OKTA" || provider === "ENTRA" ? provider
    : provider === "GOOGLE_WORKSPACE" ? "GOOGLE" : provider === "MICROSOFT_365" ? "MICROSOFT" : "OTHER";

/**
 * Connect — the person links their own account to the company's identity provider. The one way a
 * System Owner is ever linked: never by email. Asks "confirm it is you" first, then goes to the IdP and back.
 */
export const ConnectIdentityProvider: React.FC<{ provider: string | null; connected?: boolean }> = ({ provider, connected }) => {
  const t = useTranslations("settings");
  const { internalApiClient } = useAppDataContext();
  const args = { provider: providerArg(provider) };
  const [busy, setBusy] = React.useState(false);

  const connect = async () => {
    setBusy(true);
    try {
      // The company's own Workspace or Microsoft 365 goes through our application; any other provider, its own.
      const shared = provider === "GOOGLE_WORKSPACE" ? "GOOGLE" : provider === "MICROSOFT_365" ? "MICROSOFT" : null;
      const res = await withStepUp(() => shared
        ? internalApiClient.post<{ redirectUrl: string }>("/auth/provider/person", { purpose: "CONNECT", provider: shared, returnTo: "/preferences" })
        : internalApiClient.post<{ redirectUrl: string }>("/auth/sso/connect"));
      window.location.assign(res.redirectUrl);
    } catch (e) {
      // The dialog that asked "is it you" has closed: the refusal is a card, with the way to try again.
      toast.error(t("identity.connect.failed", args), {
        description: messageForError(e),
        action: { label: t("identity.connect.retry"), onClick: () => void connect() },
      });
      setBusy(false);
    }
  };

  const logo = args.provider === "OKTA" ? "okta" : args.provider === "GOOGLE" ? "google" : args.provider === "OTHER" ? null : "microsoft";

  return (
    <div className="flex min-h-12 items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element -- a fixed brand mark, served as is
          <img src={`/brand/providers/${logo}.png`} alt="" width={20} height={20} className="shrink-0" />
        )}
        <div className="min-w-0">
          <p className="text-body font-medium text-primary">{t("identity.connect.name", args)}</p>
          <p className="text-label font-normal text-tertiary">{t("identity.connect.hint", args)}</p>
        </div>
      </div>
      {connected ? (
        <StatusBadge status="active" label={t("identity.connect.done")} />
      ) : (
        <Button type="button" variant="secondary" size="sm" onClick={connect} disabled={busy}>
          {busy ? t("identity.connect.connecting") : t("identity.connect.button", args)}
        </Button>
      )}
    </div>
  );
};
