"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { IdentityConnectionDTO } from "@/api/modules/identity/dto";
import { Button } from "@/components/desact/button";
import { ActionStatus } from "@/components/models/ActionStatus";
import { removeIdentityConnectionAction, testIdentityConnectionAction } from "@/components/modules/identity/actions";
import { useInvalidateIdentity } from "@/components/modules/identity/hooks";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { showActionError, showSuccess } from "@/lib/errors/errorToast";
import { ProviderLogo, useProviderNames } from "./provider";

const SECRET_CHECK_KEY = {
  ACCEPTED: "identity.sso.testSecretAccepted",
  REJECTED: "identity.sso.testSecretRejected",
  NOT_CHECKED: "identity.sso.testSecretNotChecked",
} as const;

/** The connected provider: who it is, how many people log in with it, and the way to try it or take it away. */
export const ProviderHeader: React.FC<{ c: IdentityConnectionDTO }> = ({ c }) => {
  const t = useTranslations("settings");
  const invalidate = useInvalidateIdentity();
  const names = useProviderNames()(c.provider, c.buttonName);
  const [testing, setTesting] = React.useState(false);
  const [removing, setRemoving] = React.useState(false);
  const organisation = c.hostedDomain ?? (c.tenantId ? t("identity.provider.tenant", { tenant: c.tenantId }) : null);

  const test = async () => {
    setTesting(true);
    const res = await testIdentityConnectionAction();
    setTesting(false);
    if (res.status !== ActionStatus.SUCCESS || !res.data) {
      showActionError(res);
      return;
    }
    const secret = res.data.secret ? t(SECRET_CHECK_KEY[res.data.secret]) : null;
    const message = secret ? `${res.data.message} ${secret}` : res.data.message;
    if (res.data.ok) showSuccess(message);
    else showActionError({ errorMessage: message });
    // Testing reads the provider again from the stored address.
    void invalidate();
  };

  const remove = async () => {
    const res = await removeIdentityConnectionAction();
    setRemoving(false);
    if (res.status === ActionStatus.SUCCESS) {
      void invalidate();
      showSuccess(t("identity.sso.removed"));
    } else {
      showActionError(res);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-4 border-b border-divider px-[34px] py-6">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-card border border-divider bg-card">
        <ProviderLogo provider={c.provider} size={26} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2.5">
          <h2 className="truncate text-section-title text-primary">{names.full}</h2>
          <StatusBadge status="active" label={t("identity.connect.done")} />
        </div>
        <p className="truncate text-body text-secondary">
          {organisation
            ? t("identity.provider.peopleAt", { organisation, count: c.linkedCount })
            : t("identity.provider.people", { count: c.linkedCount })}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button type="button" variant="secondary" loading={testing} onClick={() => void test()}>{t("identity.sso.test")}</Button>
        {c.mayChangeProvider && (
          <Button type="button" variant="secondary" onClick={() => setRemoving(true)}>{t("identity.sso.remove")}</Button>
        )}
      </div>
      <ConfirmActionModal
        isOpen={removing}
        title={t("identity.sso.removeTitle")}
        description={t("identity.sso.removeBody", { count: c.linkedCount, required: c.ssoMode === "REQUIRED" ? "yes" : "no" })}
        confirmLabel={t("identity.sso.remove")}
        destructive
        onConfirmAction={remove}
        onCancelAction={() => setRemoving(false)}
      />
    </div>
  );
};
