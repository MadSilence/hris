"use client";

import { errorCodes } from "@/lib/errors/codes";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/desact/textarea";
import { Label } from "@/components/desact/label";
import { FieldError } from "@/components/desact/field-error";
import { Checkbox } from "@/components/desact/checkbox";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showActionError, showSuccess } from "@/lib/errors/errorToast";
import {
  blockUserAction,
  unblockUserAction,
  unlockUserAction,
} from "@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions";
import { withStepUpAction } from "@/components/modules/mfa/stepUp";
import { resetUserMfaAction } from "@/components/modules/mfa/actions";
import { OptionalMark } from "@/components/ui/RequiredLabel";

/**
 * The small windows Manage account opens over itself: Block and Unblock with an optional reason, Reset two-step login
 * with an out-of-band tick, and Unlock. None asks "confirm it is you" except over a protected account, where the server
 * asks and `withStepUpAction` answers.
 */
export type AccountAccessKind = "BLOCK" | "UNBLOCK" | "UNLOCK" | "RESET_MFA";


type Props = {
  /** Which window is open; null when none is. */
  kind: AccountAccessKind | null;
  userId: string;
  fullName: string;
  /** The first name the windows speak of ("Reset Reza’s two-step login?"). */
  firstName: string;
  onCloseAction: () => void;
  /** After a change went through, so the header and the dialog can show the new state. */
  onChangedAction: () => void | Promise<unknown>;
};

export function AccountAccessModal({ kind, userId, fullName, firstName, onCloseAction, onChangedAction }: Props) {
  if (kind === "RESET_MFA") {
    return (
      <ResetTwoStepWindow
        open
        userId={userId}
        firstName={firstName}
        onCloseAction={onCloseAction}
        onChangedAction={onChangedAction}
      />
    );
  }
  return (
    <SimpleAccessWindow
      kind={kind}
      userId={userId}
      fullName={fullName}
      firstName={firstName}
      onCloseAction={onCloseAction}
      onChangedAction={onChangedAction}
    />
  );
}

/** Block, Unblock (each with an optional reason that goes to the journal) and Unlock. */
function SimpleAccessWindow({
  kind, userId, fullName, firstName, onCloseAction, onChangedAction,
}: Omit<Props, "kind"> & { kind: Exclude<AccountAccessKind, "RESET_MFA"> | null }) {
  const t = useTranslations("organization");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (kind) {
      setReason("");
      setError(null);
    }
  }, [kind]);

  const confirm = async () => {
    if (!kind) return;
    setBusy(true);
    setError(null);
    try {
      if (kind === "UNLOCK") {
        const res = await withStepUpAction(() => unlockUserAction({ userId }));
        onCloseAction();
        if (res.status === ActionStatus.SUCCESS) {
          showSuccess(t("profile.access.unlocked", { name: fullName }));
          await onChangedAction();
        } else {
          showActionError(res);
        }
        return;
      }
      const submission = { userId, reason: reason.trim() || null };
      const res = await withStepUpAction(() =>
        kind === "BLOCK" ? blockUserAction(submission) : unblockUserAction(submission));
      if (res.status === ActionStatus.SUCCESS) {
        onCloseAction();
        // Unblocking ends with a toast; a block shows itself in the dialog's red line.
        if (kind === "UNBLOCK") showSuccess(t("profile.access.unblocked"));
        await onChangedAction();
      } else {
        setError(res.errorMessage ?? null);
      }
    } finally {
      setBusy(false);
    }
  };

  const copy = kind === "BLOCK"
    ? {
      title: t("profile.access.blockTitle", { name: firstName }),
      description: t("profile.access.blockText", { name: firstName }),
      confirmLabel: t("profile.manageAccount.block.button"),
      placeholder: t("profile.access.blockPlaceholder"),
    }
    : kind === "UNBLOCK"
      ? {
        title: t("profile.access.unblockTitle", { name: firstName }),
        description: t("profile.access.unblockText", { name: firstName }),
        confirmLabel: t("profile.manageAccount.unblock.button"),
        placeholder: t("profile.access.unblockPlaceholder"),
      }
      : {
        title: t("profile.header.unlock"),
        description: t("profile.access.unlockDescription", { name: fullName }),
        confirmLabel: t("profile.access.unlockConfirm"),
        placeholder: "",
      };

  return (
    <ConfirmActionModal
      isOpen={kind !== null}
      title={copy.title}
      description={copy.description}
      confirmLabel={copy.confirmLabel}
      // Block is red; it is undone by Unblock, but it ends somebody's sign-in at once.
      destructive={kind === "BLOCK"}
      isLoading={busy}
      errorMessage={error}
      onConfirmAction={confirm}
      onCancelAction={onCloseAction}
    >
      {(kind === "BLOCK" || kind === "UNBLOCK") && (
        <div className="space-y-1.5">
          <Label htmlFor="account-access-reason">{t("profile.access.reason")}<OptionalMark /></Label>
          <Textarea
            id="account-access-reason"
            value={reason}
            placeholder={copy.placeholder}
            onChange={(e) => setReason(e.currentTarget.value)}
            rows={2}
          />
        </div>
      )}
    </ConfirmActionModal>
  );
}

/**
 * The tick only: the admin confirms the person was checked another way than email; the journal records who. No
 * password — only a protected account makes the server ask "confirm it is you", answered by `withStepUpAction`.
 */
function ResetTwoStepWindow({
  open, userId, firstName, onCloseAction, onChangedAction,
}: { open: boolean } & Pick<Props, "userId" | "firstName" | "onCloseAction" | "onChangedAction">) {
  const t = useTranslations("organization");
  const [verified, setVerified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tickError, setTickError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setError(null);
    setTickError(null);
    setBusy(true);
    try {
      const res = await withStepUpAction(() => resetUserMfaAction(userId, verified));
      if (res.status === ActionStatus.SUCCESS) {
        onCloseAction();
        showSuccess(t("profile.access.mfaReset"));
        await onChangedAction();
      } else if (res.code === errorCodes.auth.MFA_RESET_NOT_VERIFIED) {
        setTickError(res.errorMessage ?? null);
      } else {
        setError(res.errorMessage ?? null);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <ConfirmActionModal
      isOpen={open}
      title={t("profile.access.mfaTitle", { name: firstName })}
      description={t("profile.access.mfaText", { name: firstName })}
      confirmLabel={t("profile.access.mfaConfirm")}
      isLoading={busy}
      errorMessage={error}
      onConfirmAction={confirm}
      onCancelAction={onCloseAction}
    >
      {/* Email is the channel an attacker most likely holds, so the admin says they checked another way. */}
      <div>
        <div className="flex items-start gap-2">
          <Checkbox
            id="reset-mfa-verified"
            className="mt-px"
            checked={verified}
            aria-invalid={tickError ? true : undefined}
            onCheckedChange={(v) => {
              setVerified(Boolean(v));
              if (tickError) setTickError(null);
            }}
          />
          <Label htmlFor="reset-mfa-verified" className="font-normal leading-snug">
            {t("profile.access.verified", { name: firstName })}
          </Label>
        </div>
        <FieldError>{tickError}</FieldError>
      </div>
    </ConfirmActionModal>
  );
}
