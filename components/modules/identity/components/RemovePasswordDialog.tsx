"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FormError } from "@/components/feedback/FormError";
import { ActionStatus } from "@/components/models/ActionStatus";
import { PasswordField } from "@/components/modules/auth/components/PasswordField";
import { withStepUpAction } from "@/components/modules/mfa/stepUp";
import { removePasswordAction } from "../actions/personalSignInActions";

/** The refusal for a wrong current password; the backend binds it to `currentPassword`. */
const CURRENT_PASSWORD_WRONG = "AUTH00004";

type Props = {
  open: boolean;
  /** The way in that remains: `GOOGLE`, `MICROSOFT`, or anything else for the company's single sign-on. */
  provider: string;
  onClose: () => void;
  onDone: () => Promise<unknown>;
};

/**
 * *Remove password* — asks for the current one. The primary button is not red: nothing is lost, a password can be set
 * again at any time.
 */
export function RemovePasswordDialog({ open, provider, onClose, onDone }: Props) {
  const t = useTranslations("settings");
  const tAuth = useTranslations("auth");
  const [current, setCurrent] = React.useState("");
  const [fieldError, setFieldError] = React.useState<string | undefined>(undefined);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setCurrent("");
      setFieldError(undefined);
      setError(null);
    }
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!current) return setFieldError(tAuth("changePassword.validation.currentRequired"));
    setBusy(true);
    setError(null);
    const res = await withStepUpAction(() => removePasswordAction(current));
    setBusy(false);
    if (res.status === ActionStatus.SUCCESS) {
      await onDone();
      onClose();
      return;
    }
    const onCurrent = res.fieldErrors?.currentPassword
      ?? (res.code === CURRENT_PASSWORD_WRONG ? res.errorMessage : undefined);
    if (onCurrent) setFieldError(onCurrent);
    else setError(res.errorMessage ?? null);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !busy && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>{t("signIn.removePassword")}</DialogTitle>
            <DialogDescription>{t("signIn.removePasswordLead", { provider })}</DialogDescription>
          </DialogHeader>
          <PasswordField id="remove-password-current" label={tAuth("changePassword.currentPassword")} value={current}
                         onChange={(v) => { setCurrent(v); setFieldError(undefined); }}
                         error={fieldError} autoComplete="current-password" autoFocus />
          <FormError message={error} />
          <DialogFooter>
            <DialogCancel onClick={onClose} disabled={busy}>{t("signIn.cancel")}</DialogCancel>
            <Button type="submit" loading={busy}>{t("signIn.removePassword")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
