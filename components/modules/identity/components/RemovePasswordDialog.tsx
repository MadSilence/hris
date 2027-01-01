"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FormError } from "@/components/feedback/FormError";
import { ActionStatus } from "@/components/models/ActionStatus";
import { answered } from "@/lib/errors/answered";
import { removePasswordAction } from "../actions/personalSignInActions";


type Props = {
  open: boolean;
  /** The way in that remains: `GOOGLE`, `MICROSOFT`, or anything else for the company's single sign-on. */
  provider: string;
  onClose: () => void;
  onDone: () => Promise<unknown>;
};

/**
 * *Remove password*. The primary button is not red: nothing is lost, a password can be set again at any time.
 */
export function RemovePasswordDialog({ open, provider, onClose, onDone }: Props) {
  const t = useTranslations("settings");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (open) setError(null);
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await answered(removePasswordAction());
    setBusy(false);
    if (res.status === ActionStatus.SUCCESS) {
      await onDone();
      onClose();
      return;
    }
    setError(res.errorMessage ?? null);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !busy && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>{t("signIn.removePassword")}</DialogTitle>
            <DialogDescription>{t("signIn.removePasswordLead", { provider })}</DialogDescription>
          </DialogHeader>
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
