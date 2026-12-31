"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Mail01Icon } from "@hugeicons/core-free-icons";

import { buttonVariants } from "@/components/desact/button";
import { Label } from "@/components/desact/label";
import { ActionStatus } from "@/components/models/ActionStatus";
import { AuthBack, AuthHeading, AuthSplit } from "@/components/modules/auth/layout";
import { EmailForm, useEmailForm } from "@/components/modules/auth/components/EmailForm";
import { ResendLine } from "@/components/modules/auth/components/ResendLine";
import { remindCompanyAddressesAction } from "@/components/modules/companyAddress/actions/companyAddressActions";

/**
 * "Find your company". The answer reads the same whatever exists: no email arrives when the address can
 * log in nowhere, and the screen never says which. Resend uses the same limit.
 */
export function FindCompanyContainer() {
  const t = useTranslations("auth");
  const [sentTo, setSentTo] = useState<string | null>(null);

  const send = async (address: string) => {
    const res = await remindCompanyAddressesAction({ email: address });
    return res.status === ActionStatus.SUCCESS ? null : (res.errorMessage ?? null);
  };

  const form = useEmailForm({ send, onSent: setSentTo });

  if (sentTo) {
    return (
      <AuthSplit brand={{ kind: "noddo" }} back={<AuthBack onClick={() => setSentTo(null)} />}>
        <AuthHeading
          icon={Mail01Icon}
          tone="accent"
          title={t("root.find.sentTitle")}
          lead={t.rich("root.find.sentBody", { email: sentTo, b: (c) => <b className="font-medium text-primary [overflow-wrap:anywhere]">{c}</b> })}
        />
        <ResendLine onResend={() => send(sentTo)} sentText={t("root.find.askedAgain")} />
        <a href="/login" className={buttonVariants({ size: "lg", className: "w-full" })}>{t("root.find.backToLogin")}</a>
      </AuthSplit>
    );
  }

  return (
    <AuthSplit brand={{ kind: "noddo" }} back={<AuthBack href="/login" />}>
      <AuthHeading title={t("root.find.title")} lead={t("root.find.lead")} />
      <EmailForm form={form} id="find-company-email" label={<Label htmlFor="find-company-email">{t("fields.workEmail")}</Label>}
                 submitLabel={t("root.find.submit")} />
    </AuthSplit>
  );
}
