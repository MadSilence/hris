"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Mail01Icon } from "@hugeicons/core-free-icons";

import { buttonVariants } from "@/components/desact/button";
import { Label } from "@/components/desact/label";
import { ActionStatus } from "@/components/models/ActionStatus";
import { AuthBack, AuthHeading, AuthSplit } from "@/components/modules/auth/layout";
import type { AuthBrand } from "@/models/company";
import { EmailForm, useEmailForm } from "@/components/modules/auth/components/EmailForm";
import { ResendLine } from "@/components/modules/auth/components/ResendLine";
import { forgotPasswordAction } from "@/components/modules/auth/passwordReset/actions/passwordResetActions";

/** Asks for a reset link for `address`; null when it went, else the refusal to show. */
export async function sendPasswordResetLink(address: string): Promise<string | null> {
  const res = await forgotPasswordAction({ email: address });
  return res.status === ActionStatus.SUCCESS ? null : (res.errorMessage ?? null);
}

/**
 * "Check your email" — after "Forgot your password?", and straight from the login's alert from the third wrong
 * password in a row. The caller frames it and gives the way back.
 */
export function ForgotPasswordSent({ email }: { email: string }) {
  const t = useTranslations("auth");
  return (
    <>
      <AuthHeading
        icon={Mail01Icon}
        tone="accent"
        title={t("forgot.sentTitle")}
        lead={t.rich("forgot.sentBody", { email, b: (c) => <b className="font-medium text-primary [overflow-wrap:anywhere]">{c}</b> })}
      />
      <ResendLine onResend={() => sendPasswordResetLink(email)} />
      <a href="/login" className={buttonVariants({ size: "lg", className: "w-full" })}>{t("forgot.backToLogin")}</a>
    </>
  );
}

/**
 * "Forgot your password?", then "Check your email", which reads the same whatever exists — no email arrives when the
 * address has no account here — and resending shares the limit of the first ask and of the login code.
 */
export function ForgotPasswordContainer({ brand }: { brand: AuthBrand }) {
  const t = useTranslations("auth");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useEmailForm({ send: sendPasswordResetLink, onSent: setSentTo });

  if (sentTo) {
    return (
      <AuthSplit brand={brand} back={<AuthBack onClick={() => setSentTo(null)} />}>
        <ForgotPasswordSent email={sentTo} />
      </AuthSplit>
    );
  }

  return (
    <AuthSplit brand={brand} back={<AuthBack href="/login" />}>
      <AuthHeading title={t("forgot.title")} lead={t("forgot.lead")} />
      <EmailForm form={form} id="forgot-email" label={<Label htmlFor="forgot-email">{t("fields.email")}</Label>} submitLabel={t("forgot.submit")} />
    </AuthSplit>
  );
}
