"use client";

import { useEffect, useState } from "react";
import { useFormik } from "formik";
import { useTranslations } from "next-intl";
import * as Yup from "yup";
import { SentIcon } from "@hugeicons/core-free-icons";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { Label } from "@/components/desact/label";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { DatePicker, dateToISO } from "@/components/ui/DatePicker";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { ActionStatus } from "@/components/models/ActionStatus";
import { inviteUserAction } from "@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions";
import type { InviteStateDTO } from "@/api/modules/users/clients/hrisApiUsersClient";
import { FieldError } from "@/components/desact/field-error";
import { showActionError, showSuccess } from "@/lib/errors/errorToast";
import { pronounSelect } from "@/models/user/pronouns";
import { isEmail } from "@/lib/email";
import { withStepUpAction } from "@/components/modules/mfa/stepUp";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";

type Props = {
  open: boolean;
  userId: string;
  fullName: string;
  /** The name the dialog and its toast call the person by. */
  firstName: string;
  /** `sys:pronouns`: the line about what happens next reads "she", "he", or "they" when none is set. */
  pronouns?: string | null;
  /** The address on record; with none, the dialog asks for it. */
  email?: string | null;
  /** Somebody already invited gets a new link, and the old one stops working. */
  isResend?: boolean;
  onCloseAction: () => void;
  /** Handed the invitation as it now stands, so the caller can show it without waiting for a refetch. */
  onInvitedAction: (state: InviteStateDTO | null) => void | Promise<void>;
};

type Values = { email: string; when: "now" | "later"; sendOn: string };

const tomorrowISO = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return dateToISO(d);
};

const FALLBACK_DOMAIN = "company.com";

/**
 * Invite a person — now, or on a chosen day. A missing email is not a refusal: the dialog asks for the work email, and
 * the backend's `INVITE_EMAIL_REQUIRED` lands on that field if the record changed underneath.
 */
export function InviteUserModal({
  open, userId, fullName, firstName, pronouns, email, isResend: isResendNow = false, onCloseAction, onInvitedAction,
}: Props) {
  const t = useTranslations("organization");
  const tAuth = useTranslations("auth");
  const tCommon = useTranslations("common");
  const { user: me } = useCurrentUser();
  const hasEmail = Boolean(email);
  // Fixed when the dialog opens: the caller learns of the invitation before the dialog closes, and the dialog must not
  // turn into "Resend invitation · Sending…" for the moment it takes to go.
  const [isResend, setIsResend] = useState(isResendNow);
  // The company's own domain is the one its people's addresses end in — the inviter's is at hand.
  const domain = me?.email?.split("@")[1] || FALLBACK_DOMAIN;
  const name = firstName || fullName;

  const formik = useFormik<Values>({
    initialValues: { email: email ?? "", when: "now", sendOn: "" },
    validationSchema: Yup.object({
      email: hasEmail
        ? Yup.string().trim()
        : Yup.string().trim().required(tAuth("fields.emailRequired"))
          .test("email", tAuth("fields.emailInvalid"), (v) => !v || isEmail(v)),
      when: Yup.string().oneOf(["now", "later"]),
      sendOn: Yup.string().when("when", {
        is: "later",
        then: (s) => s.required(t("profile.invite.dateRequired")),
      }),
    }),
    onSubmit: async (values, helpers) => {
      const typed = values.email.trim();
      // A new address on a protected account asks "confirm it is you" first.
      const res = await withStepUpAction(() => inviteUserAction({
        userId,
        email: !hasEmail && typed ? typed : null,
        sendOn: values.when === "later" && !isResend ? values.sendOn : null,
      }));
      if (res.status !== ActionStatus.SUCCESS) {
        // The dialog stays open with what was typed: sending again is the retry.
        if (res.fieldErrors?.email) helpers.setFieldError("email", res.fieldErrors.email);
        else showActionError(res);
        return;
      }
      await onInvitedAction(res.data ?? null);
      if (values.when === "now" || isResend) showSuccess(t("profile.invite.sent", { name }));
      onCloseAction();
    },
  });

  useEffect(() => {
    if (open) {
      setIsResend(isResendNow);
      formik.resetForm({ values: { email: email ?? "", when: "now", sendOn: "" } });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const busy = formik.isSubmitting;
  const later = formik.values.when === "later" && !isResend;
  const emailError = formik.touched.email ? formik.errors.email : undefined;

  // Inviting is an act, not a save: leaving with something typed only offers to discard it.
  const discard = useConfirmDiscard({ dirty: formik.dirty, busy, onClose: onCloseAction });

  return (
    <>
    <Dialog open={open} onOpenChange={(v) => { if (!v) discard.requestClose(); }}>
      <DialogContent className="sm:max-w-lg" hideClose>
        <DialogHeader>
          <DialogTitle>{isResend ? t("profile.header.resendInvitation") : t("profile.invite.title", { name })}</DialogTitle>
          <DialogDescription>
            {isResend
              ? t("profile.invite.resendDescription", { name: fullName })
              : hasEmail
                ? t.rich("profile.invite.sendTo", {
                  email: email ?? "",
                  pronoun: pronounSelect(pronouns),
                  b: (chunks) => <strong className="font-semibold text-primary">{chunks}</strong>,
                })
                : t("profile.invite.noEmail", { name, pronoun: pronounSelect(pronouns) })}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {!hasEmail && (
            <div className="space-y-1.5">
              <Label htmlFor="invite-email">{tAuth("fields.workEmail")}<RequiredMark /></Label>
              <Input
                id="invite-email"
                name="email"
                type="email"
                autoFocus
                placeholder={t("profile.invite.emailPlaceholder", { domain })}
                value={formik.values.email}
                onChange={(e) => {
                  formik.handleChange(e);
                  // Typing clears the refusal; it comes back on the next Send.
                  formik.setFieldTouched("email", false, false);
                }}
                disabled={busy}
                aria-invalid={Boolean(emailError)}
              />
              {emailError && <FieldError>{emailError}</FieldError>}
            </div>
          )}

          {!isResend && (
            <div className="space-y-2">
              <Label>{t("profile.invite.when")}</Label>
              <RadioGroup
                value={formik.values.when}
                onValueChange={(v) => formik.setFieldValue("when", v)}
                className="space-y-1"
              >
                <label className="flex items-center gap-2 text-body" htmlFor="invite-now">
                  <RadioGroupItem value="now" id="invite-now" />
                  {t("profile.invite.now")}
                </label>
                <label className="flex items-center gap-2 text-body" htmlFor="invite-later">
                  <RadioGroupItem value="later" id="invite-later" />
                  {t("profile.invite.onDate")}
                </label>
              </RadioGroup>
              {later && (
                <div className="space-y-1.5 pl-6">
                  <DatePicker
                    value={formik.values.sendOn}
                    onChange={(v) => formik.setFieldValue("sendOn", v)}
                    min={tomorrowISO()}
                    disabled={busy}
                    ariaLabel={tCommon("scheduledChanges.sendOn")}
                    invalid={Boolean(formik.touched.sendOn && formik.errors.sendOn)}
                  />
                  {formik.touched.sendOn && formik.errors.sendOn && (
                    <FieldError>{formik.errors.sendOn}</FieldError>
                  )}
                  <p className="text-hint text-tertiary">
                    {t("profile.invite.timezoneNote")}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <DialogCancel onClick={discard.requestClose} disabled={busy}>
            {tCommon("actions.cancel")}
          </DialogCancel>
          <Button type="button"
            onClick={async () => {
              await formik.setTouched({ email: true, sendOn: true });
              formik.handleSubmit();
            }}
            disabled={busy}
          >
            {!busy && !later && <Icon icon={SentIcon} size="sm" />}
            {busy ? t("profile.invite.sending") : later ? t("profile.invite.schedule") : t("profile.invite.sendInvite")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <ConfirmCancelModal {...discard.confirmProps} />
    </>
  );
}
