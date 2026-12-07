"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/desact/button";
import { ActionStatus } from "@/components/models/ActionStatus";
import { decideOAuthAction } from "@/components/modules/oauth/actions";
import type { OAuthConsent as Consent } from "@/api/modules/oauth/services";

type Props = { consent: Consent; params: Record<string, string> };

/**
 * The consent an outside client asks for (INTEGRATION_FOUNDATION_PLAN.md 1.3). Bare until its spec is `ready`
 * (8.4, `design/briefs/INTEGRATIONS_BRIEF.md`): the words are final, the layout is the login card's.
 */
export function OAuthConsent({ consent, params }: Props) {
  const t = useTranslations("auth.oauth");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const decide = async (approve: boolean) => {
    setBusy(true);
    setError(null);
    const result = await decideOAuthAction({ approve, params });
    if (result.status === ActionStatus.SUCCESS && result.data) {
      window.location.assign(result.data);
      return;
    }
    setBusy(false);
    setError(result.errorMessage ?? t("failed"));
  };

  return (
    <div className="flex flex-col gap-6">
      <p className="text-body text-secondary">
        {t.rich("lead", {
          client: consent.clientName,
          company: consent.companyName,
          b: (chunks) => <strong className="text-primary">{chunks}</strong>,
        })}
      </p>
      <ul className="flex flex-col gap-2 text-body">
        <li>{t("mayRead")}</li>
        <li>{t("mayPropose")}</li>
        <li>{t("mayNotWrite")}</li>
      </ul>
      <p className="text-small text-secondary">{t("where", { host: consent.redirectHost })}</p>
      {error ? <p role="alert" className="text-small text-danger">{error}</p> : null}
      <div className="flex flex-col gap-2">
        <Button type="button" size="lg" className="w-full" disabled={busy} onClick={() => decide(true)}>
          {t("allow", { client: consent.clientName })}
        </Button>
        <Button type="button" size="lg" variant="secondary" className="w-full" disabled={busy} onClick={() => decide(false)}>
          {t("deny")}
        </Button>
      </div>
      <p className="text-small text-secondary">{t("endLater")}</p>
    </div>
  );
}
