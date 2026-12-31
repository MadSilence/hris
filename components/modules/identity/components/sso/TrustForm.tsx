"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { IdentityConnectionDTO } from "@/api/modules/identity/dto";
import { Checkbox } from "@/components/desact/checkbox";
import { Label } from "@/components/desact/label";
import { explain } from "@/lib/feedback/explainToast";
import { FormButtons } from "./FormButtons";
import { useSaveConnection } from "./useSaveConnection";

/** What noddo believes of the provider. The System owner's alone: pressed by somebody else, a box says whose it is. */
export const TrustForm: React.FC<{ c: IdentityConnectionDTO; onClose: () => void }> = ({ c, onClose }) => {
  const t = useTranslations("settings");
  const { save, saving, error } = useSaveConnection();
  const [version] = React.useState(c.version);
  const [trustIdpMfa, setTrustIdpMfa] = React.useState(c.trustIdpMfa);
  const [trustEmail, setTrustEmail] = React.useState(c.trustEmail);
  const locked = !c.mayChangeProvider;
  const press = (set: (on: boolean) => void) => (value: boolean | "indeterminate") =>
    locked ? explain(t("identity.sso.ownerOnly")) : set(value === true);
  // A pinned provider's address is the organisation's own and is trusted anyway; a SAML assertion always is.
  const asksEmail = c.clientKind === "OWN" && c.provider === "OTHER" && c.protocol === "OIDC";

  return (
    <>
      {locked && <p className="text-hint text-tertiary">{t("identity.sso.ownerOnlyHint")}</p>}
      <div className="flex items-start gap-2">
        <Checkbox id="idp-trust-mfa" className="mt-px" checked={trustIdpMfa} onCheckedChange={press(setTrustIdpMfa)} />
        <div className="space-y-0.5">
          <Label htmlFor="idp-trust-mfa" className="font-normal">{t("identity.sso.trustIdpMfa")}</Label>
          <p className="text-hint text-tertiary">{t("identity.sso.trustIdpMfaHint")}</p>
        </div>
      </div>
      {asksEmail && (
        <div className="flex items-start gap-2">
          <Checkbox id="idp-trust-email" className="mt-px" checked={trustEmail} onCheckedChange={press(setTrustEmail)} />
          <div className="space-y-0.5">
            <Label htmlFor="idp-trust-email" className="font-normal">{t("identity.sso.trustEmail")}</Label>
            <p className="text-hint text-tertiary">{t("identity.sso.trustEmailHint")}</p>
          </div>
        </div>
      )}
      {!locked && (
        <FormButtons
          onCancel={onClose}
          onSave={() => void save({ trustIdpMfa, ...(asksEmail ? { trustEmail } : {}), version }).then((saved) => saved && onClose())}
          saving={saving}
          error={error}
        />
      )}
    </>
  );
};
