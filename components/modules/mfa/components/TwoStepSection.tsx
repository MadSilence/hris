"use client";

import * as React from "react";
import { FieldError } from "@/components/desact/field-error";
import { useTranslations } from "next-intl";
import { ComputerIcon, SmartPhone01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Label } from "@/components/desact/label";
import { Skeleton } from "@/components/desact/skeleton";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ActionStatus } from "@/components/models/ActionStatus";
import { answered } from "@/lib/errors/answered";
import { useDateFormatter } from "@/lib/date";
import { showActionError } from "@/lib/errors/errorToast";
import { describeUserAgent } from "@/components/modules/sessions/components/describeUserAgent";
import { useMfaStatus, useInvalidateMfaStatus } from "@/components/modules/mfa/hooks";
import {
  confirmMfaEnrolmentAction,
  disableMfaAction,
  forgetAllTrustedDevicesAction,
  forgetTrustedDeviceAction,
  regenerateBackupCodesAction,
  startMfaEnrolmentAction,
} from "@/components/modules/mfa/actions";
import { BackupCodesSheet, CodeField, TotpEnrolment } from "@/components/modules/mfa/pieces";

type Dialogs = "disable" | "codes" | null;
type Enrolment = { otpauthUri: string; secret: string };

/**
 * "Two-Step Sign-In" on a person's own preferences: on or off, setting it up, new
 * backup codes, switching it off, and the devices that skip the code.
 */
export const TwoStepSection: React.FC = () => {
  const formatDisplayDate = useDateFormatter();
  const t = useTranslations("auth");
  const status = useMfaStatus();
  const invalidate = useInvalidateMfaStatus();
  const [dialog, setDialog] = React.useState<Dialogs>(null);
  const [codes, setCodes] = React.useState<string[] | null>(null);
  const [enrolment, setEnrolment] = React.useState<Enrolment | null>(null);
  const [starting, setStarting] = React.useState(false);

  if (status.isLoading) return <Skeleton className="h-12 w-full" />;
  if (status.error) return <ErrorState error={status.error} />;
  const s = status.data!;

  const regenerate = async () => {
    const res = await answered(regenerateBackupCodesAction());
    if (res.status === ActionStatus.SUCCESS && res.data) {
      setCodes(res.data.backupCodes);
      setDialog("codes");
      void invalidate();
    } else if (res.status === ActionStatus.ERROR) {
      showActionError(res);
    }
  };

  const setUp = async () => {
    setStarting(true);
    const res = await answered(startMfaEnrolmentAction());
    setStarting(false);
    if (res.status === ActionStatus.SUCCESS && res.data) setEnrolment(res.data);
    else showActionError(res);
  };

  const forget = async (id?: string) => {
    const res = id ? await answered(forgetTrustedDeviceAction(id)) : await answered(forgetAllTrustedDevicesAction());
    if (res.status === ActionStatus.ERROR) showActionError(res);
    void invalidate();
  };

  return (
    <div>
      <div className="flex min-h-12 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Icon icon={SmartPhone01Icon} className="flex-none text-tertiary" />
          <div className="min-w-0">
            <p className="text-body font-medium text-primary">{t("mfa.section.app")}</p>
            {(s.enrolled || s.required) && (
              <p className="text-label font-normal text-tertiary">
                {s.enrolled ? t("mfa.section.codesLeft", { count: s.backupCodesLeft }) : t("mfa.section.requiredHint")}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-none items-center gap-3">
          <StatusBadge status={s.enrolled ? "active" : "inactive"} label={s.enrolled ? t("mfa.section.on") : t("mfa.section.off")} />
          {s.enrolled ? (
            <>
              <Button type="button" variant="secondary" size="sm" onClick={regenerate}>{t("mfa.section.newCodes")}</Button>
              {/* What the company requires of everyone is not the person's to switch off. */}
              {!s.required && (
                <Button type="button" variant="secondary" size="sm" className="text-danger-text" onClick={() => setDialog("disable")}>
                  {t("mfa.disable.submit")}
                </Button>
              )}
            </>
          ) : (
            <Button type="button" variant="secondary" size="sm" loading={starting} onClick={() => void setUp()}>{t("mfa.section.setUp")}</Button>
          )}
        </div>
      </div>

      {s.trustedDevices.length > 0 && (
        <div className="mt-3 border-t border-divider pt-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-hint font-medium text-tertiary">{t("mfa.devices.title")}</h3>
            {s.trustedDevices.length > 1 && (
              <Button type="button" variant="link" size="sm" onClick={() => void forget()}>{t("mfa.devices.forgetAll")}</Button>
            )}
          </div>
          <ul>
            {s.trustedDevices.map((d) => (
              <li key={d.id} className="flex min-h-12 items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Icon icon={ComputerIcon} className="flex-none text-tertiary" />
                  <div className="min-w-0">
                    <p className="truncate text-body font-medium text-primary">{describeUserAgent(d.label, t)}</p>
                    <p className="text-label font-normal text-tertiary">
                      {t("mfa.devices.remembered", {
                        from: formatDisplayDate(d.createdAt, { style: "medium" }),
                        until: formatDisplayDate(d.expiresAt, { style: "medium" }),
                      })}
                    </p>
                  </div>
                </div>
                <Button type="button" variant="secondary" size="sm" onClick={() => void forget(d.id)}>{t("mfa.devices.forget")}</Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {enrolment && <SetUpDialog enrolment={enrolment} onClose={() => { setEnrolment(null); void invalidate(); }} />}
      <DisableDialog open={dialog === "disable"} onClose={() => { setDialog(null); void invalidate(); }} />
      <Dialog open={dialog === "codes"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("mfa.section.newCodes")}</DialogTitle>
            <DialogDescription>{t("mfa.section.oldCodesVoid")}</DialogDescription>
          </DialogHeader>
          {codes && <BackupCodesSheet codes={codes} onDone={() => setDialog(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
};

/** The app, then the codes. */
const SetUpDialog: React.FC<{ enrolment: Enrolment; onClose: () => void }> = ({ enrolment, onClose }) => {
  const t = useTranslations("auth");
  const [signOutOthers, setSignOutOthers] = React.useState(true);
  const [codes, setCodes] = React.useState<string[] | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const confirm = async (code: string) => {
    setBusy(true);
    setError(null);
    const res = await answered(confirmMfaEnrolmentAction(code, signOutOthers));
    setBusy(false);
    if (res.status === ActionStatus.SUCCESS && res.data) setCodes(res.data.backupCodes);
    else setError(res.errorMessage ?? null);
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !busy && !codes && onClose()}>
      {/* With the QR code on screen the paragraph under it is the description; a line above it said the same. */}
      <DialogContent className="sm:max-w-md" {...(codes ? {} : { "aria-describedby": undefined })}>
        <DialogHeader>
          <DialogTitle>{t("mfaSignIn.enrol.title")}</DialogTitle>
          {codes && <DialogDescription>{t("mfa.setup.on")}</DialogDescription>}
        </DialogHeader>
        {codes ? (
          <BackupCodesSheet codes={codes} onDone={onClose} />
        ) : (
          <div className="space-y-4">
            <TotpEnrolment otpauthUri={enrolment.otpauthUri} secret={enrolment.secret} busy={busy} error={error} onConfirm={confirm} />
            <div className="flex items-center gap-2">
              <Checkbox id="mfa-sign-out-others" checked={signOutOthers} onCheckedChange={(v) => setSignOutOthers(Boolean(v))} />
              <Label htmlFor="mfa-sign-out-others">{t("mfa.setup.signOutOthers")}</Label>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

/** A current code or a backup code — never the password alone. */
const DisableDialog: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const [value, setValue] = React.useState("");
  const [backup, setBackup] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [triedOff, setTriedOff] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setValue("");
      setBackup(false);
      setError(null);
    }
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTriedOff(true);
    if (!value.trim()) return;
    setBusy(true);
    setError(null);
    const res = await answered(disableMfaAction(backup ? undefined : value.trim(), backup ? value.trim() : undefined));
    setBusy(false);
    if (res.status === ActionStatus.SUCCESS) onClose();
    else setError(res.errorMessage ?? null);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form method="post" className="space-y-4" onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>{t("mfa.disable.title")}</DialogTitle>
            <DialogDescription>{t("mfa.disable.description")}</DialogDescription>
          </DialogHeader>
          <div>
            <CodeField id="mfa-disable-code" value={value} onChange={setValue} backup={backup} disabled={busy} autoFocus />
            <FieldError>{triedOff && !value.trim() ? tCommon("validation.enterCode") : null}</FieldError>
          </div>
          <button type="button" className="text-body text-secondary underline" onClick={() => { setBackup((v) => !v); setValue(""); }}>
            {backup ? t("mfaSignIn.challenge.useApp") : t("mfaSignIn.challenge.useBackup")}
          </button>
          <FormError message={error} />
          <div className="flex justify-end gap-2">
            <DialogCancel onClick={onClose} disabled={busy}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="submit" disabled={busy}>{busy ? t("mfa.disable.submitBusy") : t("mfa.disable.submit")}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
