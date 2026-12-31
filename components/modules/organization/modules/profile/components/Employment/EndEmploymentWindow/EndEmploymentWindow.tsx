"use client";

import * as React from "react";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { Label } from "@/components/desact/label";
import { FieldError } from "@/components/desact/field-error";
import { Textarea } from "@/components/desact/textarea";
import { FormError } from "@/components/feedback/FormError";
import { DatePicker } from "@/components/ui/DatePicker";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showSuccess } from "@/lib/errors/errorToast";
import { fallbackErrorMessage, messageForError } from "@/lib/errors/errorMessages";
import { useDateFormatter } from "@/lib/date";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import type { TerminationImpactDTO } from "@/api/modules/users/clients/hrisApiUsersClient";
import type { User } from "@/models/user/User";
import { LEAVING_TYPES, type LeavingType } from "@/models/user/Employment";
import { terminateUserAction } from "@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions";
import { useRefreshPerson } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";
import {
  DEFAULT_HANDOVER,
  HandoverRow,
  handoverItemsOf,
  type HandoverChoices,
  type HandoverItem,
} from "../HandoverRow";
import { EMPTY_END, toTerminatePayload, type EndValues } from "./endEmployment";

const YES = "yes";
const NO = "no";

/**
 * End employment: the last day, and how the leaving is typed. Nothing changes for the person until the last day has
 * passed; then what they look after goes to whoever each row names.
 */
export const EndEmploymentWindow: React.FC<{
  open: boolean;
  user: User;
  firstName: string;
  onCloseAction: () => void;
  /** The change is saved and the person is about to be read again. */
  onSavedAction?: () => void;
}> = ({ open, user, firstName, onCloseAction, onSavedAction }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const formatDate = useDateFormatter();
  const today = useCompanyToday();
  const { internalApiClient } = useAppDataContext();
  const refreshPerson = useRefreshPerson();

  const [values, setValues] = useState<EndValues>(EMPTY_END);
  const [handover, setHandover] = useState<HandoverChoices>(DEFAULT_HANDOVER);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setValues(EMPTY_END);
    setHandover(DEFAULT_HANDOVER);
    setTried(false);
    setServerError(null);
    setFieldErrors({});
  }, [open]);

  const set = <K extends keyof EndValues>(key: K) => (value: EndValues[K]) => setValues((v) => ({ ...v, [key]: value }));

  // What the person looks after, as of the last day typed: requests may start or end before it.
  const impact = useQuery<TerminationImpactDTO>({
    queryKey: ["TERMINATION_IMPACT", user.id, values.lastDay],
    enabled: open,
    queryFn: () =>
      internalApiClient.get<TerminationImpactDTO>(
        `/users/${user.id}/termination-impact${values.lastDay ? `?lastWorkingDay=${values.lastDay}` : ""}`,
      ),
    placeholderData: (previous) => previous,
  });
  const items = handoverItemsOf(impact.data?.decisions);
  const looksAfter = items.length > 0;

  const dirty = JSON.stringify(values) !== JSON.stringify(EMPTY_END) || JSON.stringify(handover) !== JSON.stringify(DEFAULT_HANDOVER);
  const discard = useConfirmDiscard({ dirty, busy, onClose: onCloseAction });

  const lastDayError = fieldErrors.lastWorkingDay ?? (tried && !values.lastDay ? t("profile.employment.lastDayRequired") : null);

  const submit = async () => {
    setTried(true);
    if (!values.lastDay || busy) return;
    setBusy(true);
    setServerError(null);
    setFieldErrors({});
    try {
      const result = await terminateUserAction({ userId: user.id, ...toTerminatePayload(values, handover) });
      if (result.status !== ActionStatus.SUCCESS) {
        if (result.fieldErrors?.lastWorkingDay) setFieldErrors(result.fieldErrors);
        else setServerError(result.errorMessage ?? fallbackErrorMessage());
        return;
      }
      showSuccess(t("profile.employment.toast.endsOn", { date: formatDate(values.lastDay, { style: "medium" }) }));
      onCloseAction();
      onSavedAction?.();
      await refreshPerson(user.id);
    } catch (error) {
      setServerError(messageForError(error));
    } finally {
      setBusy(false);
    }
  };

  const manager = user.manager ? { id: user.manager.id, name: user.manager.name, avatarUrl: user.manager.avatarUrl } : null;

  // A process needs somebody who can sign in, so its default may be somebody else: a manager further up, or an admin.
  const runner = impact.data?.decisions?.processes?.[0]?.defaultManager ?? null;
  const processManager = runner?.id === manager?.id ? manager : runner && { id: runner.id, name: runner.name ?? "" };

  const rowWords = (item: HandoverItem): { title: string; count: string } => {
    switch (item.kind) {
      case "units":
        return { title: t("profile.employment.handover.units", { name: firstName }), count: item.names.join(", ") };
      case "requests":
        return {
          title: t("profile.employment.handover.requests"),
          count: t("profile.employment.handover.requestsCount", { count: item.people }),
        };
      case "tasks":
        return {
          title: t("profile.employment.handover.tasks"),
          count: t("profile.employment.handover.tasksCount", { count: item.count }),
        };
      case "processes":
        return {
          title: t("profile.employment.handover.processes", { name: firstName }),
          count: item.onboardings === item.count
            ? t("profile.employment.handover.onboardings", { count: item.count })
            : item.offboardings === item.count
              ? t("profile.employment.handover.offboardings", { count: item.count })
              : t("profile.employment.handover.processesCount", { count: item.count }),
        };
      case "policies":
        return {
          title: t("profile.employment.handover.policies"),
          count: t("profile.employment.handover.policiesCount", { count: item.count }),
        };
    }
  };

  const gap = looksAfter ? "mt-5.5" : "mt-7";

  return (
    <>
      <Dialog open={open} onOpenChange={(next) => !next && discard.requestClose()}>
        <DialogContent frame="simple" hideClose className={looksAfter ? "p-10 sm:max-w-[640px]" : "p-10 sm:max-w-[560px]"}>
          <DialogTitle>{t("profile.employment.endTitle")}</DialogTitle>
          <DialogDescription className="mt-2 mb-7">
            {looksAfter ? t("profile.employment.endLineHandover") : t("profile.employment.endLine", { name: firstName })}
          </DialogDescription>

          <form
            noValidate
            className="record-fields"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            <FormError message={serverError} className="mb-5"/>

            <div className="grid grid-cols-2 gap-5">
              <div className="min-w-0">
                <Label htmlFor="end-last-day" className="mb-2 block">
                  {t("profile.employment.fields.lastDay")}
                  <RequiredMark/><RequiredMark />
                </Label>
                <DatePicker
                  id="end-last-day"
                  value={values.lastDay}
                  onChange={set("lastDay")}
                  placeholder={t("profile.employment.pickDate")}
                  clearable={false}
                  invalid={Boolean(lastDayError)}
                  disabled={busy}
                />
                {lastDayError ? (
                  <FieldError>{lastDayError}</FieldError>
                ) : values.lastDay && values.lastDay < today ? (
                  <p role="status" className="mt-1.5 text-hint text-status-pending-text">{t("profile.employment.lastDayPast")}</p>
                ) : (
                  <p className="mt-1.5 text-hint text-tertiary">{t("profile.employment.lastDayHint")}</p>
                )}
              </div>
              <div className="min-w-0">
                <Label htmlFor="end-notice" className="mb-2 block">{t("profile.employment.fields.noticeGivenOn")}</Label>
                <DatePicker
                  id="end-notice"
                  value={values.noticeGivenOn}
                  onChange={set("noticeGivenOn")}
                  placeholder={t("profile.employment.pickDate")}
                  max={values.lastDay || undefined}
                  disabled={busy}
                />
              </div>
            </div>

            <div className={gap}>
              <Label id="end-type" className="mb-2 block">{t("profile.employment.fields.type")}</Label>
              <SegmentedControl<LeavingType>
                aria-labelledby="end-type"
                fill={false}
                options={LEAVING_TYPES.map((type) => ({ value: type, label: t(`profile.employment.leavingTypes.${type}`) }))}
                value={values.type}
                onChange={set("type")}
                onClear={() => set("type")(null)}
                disabled={busy}
              />
            </div>

            <div className={gap}>
              <Label id="end-rehire" className="mb-2 block">{t("profile.employment.fields.canBeRehired")}</Label>
              <SegmentedControl
                aria-labelledby="end-rehire"
                fill={false}
                options={[
                  { value: YES, label: t("profile.employment.yes") },
                  { value: NO, label: t("profile.employment.no") },
                ]}
                value={values.canBeRehired === null ? null : values.canBeRehired ? YES : NO}
                onChange={(v) => set("canBeRehired")(v === YES)}
                onClear={() => set("canBeRehired")(null)}
                disabled={busy}
              />
            </div>

            <div className={gap}>
              <Label htmlFor="end-reason" className="mb-2 block">{t("profile.employment.fields.leavingReason")}</Label>
              <Textarea
                id="end-reason"
                rows={3}
                value={values.reason}
                onChange={(e) => set("reason")(e.target.value)}
                disabled={busy}
              />
            </div>

            {looksAfter && (
              <div className="mt-7 border-t border-divider pt-7">
                <h3 className="font-heading text-card-title font-semibold text-primary">
                  {t("profile.employment.handover.title", { name: firstName })}
                </h3>
                <p className="mt-1 text-label text-secondary">{t("profile.employment.handover.line", { name: firstName })}</p>
                <div className="mt-4 flex flex-col gap-3.5">
                  {items.map((item) => {
                    const words = rowWords(item);
                    return (
                      <HandoverRow
                        key={item.kind}
                        title={words.title}
                        count={words.count}
                        choice={handover[item.kind]}
                        onChange={(choice) => setHandover((h) => ({ ...h, [item.kind]: choice }))}
                        manager={item.kind === "processes" ? processManager : manager}
                        notLineManager={item.kind === "processes" && processManager?.id !== manager?.id}
                        leaverName={firstName}
                        excludeId={user.id}
                        disabled={busy}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-9 flex items-center justify-end gap-2">
              <DialogCancel onClick={discard.requestClose} disabled={busy}>
                {tCommon("actions.cancel")}
              </DialogCancel>
              <Button type="submit" loading={busy}>{t("profile.employment.endSubmit")}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmCancelModal {...discard.confirmProps}/>
    </>
  );
};
