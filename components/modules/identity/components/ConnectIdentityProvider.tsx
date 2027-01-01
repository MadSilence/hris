"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { toast } from "sonner";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { messageForError } from "@/lib/errors/errorMessages";
import { knownProvider } from "@/models/identity";
import { useLeaveForProvider } from "../hooks";
import { ProviderLogo } from "./sso/provider";

/**
 * Connect — the person links their own account to the company's identity provider. The one way a
 * System Owner is ever linked: never by email.
 */
export const ConnectIdentityProvider: React.FC<{ provider: string | null; connected?: boolean }> = ({ provider, connected }) => {
  const t = useTranslations("settings");
  const { internalApiClient } = useAppDataContext();
  const leaveForProvider = useLeaveForProvider();
  const known = knownProvider(provider);
  // The provider as the messages choose between them (`{provider, select, …}`); anything else is "other".
  const args = { provider: known ? (known.shared ?? provider ?? "OTHER") : "OTHER" };
  const [busy, setBusy] = React.useState(false);

  const connect = async () => {
    setBusy(true);
    try {
      // The company's own Workspace or Microsoft 365 goes through our application; any other provider, its own.
      if (known?.shared) {
        await leaveForProvider({ purpose: "CONNECT", provider: known.shared, returnTo: "/preferences" });
      } else {
        window.location.assign((await internalApiClient.post<{ redirectUrl: string }>("/auth/sso/connect")).redirectUrl);
      }
    } catch (e) {
      toast.error(t("identity.connect.failed", args), {
        description: messageForError(e),
        action: { label: t("identity.connect.retry"), onClick: () => void connect() },
      });
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-12 items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        {known && <ProviderLogo provider={provider} size={20} />}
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
