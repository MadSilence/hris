"use client";

import { FC, FormEvent, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { FormError } from "@/components/feedback/FormError";
import { FieldError } from "@/components/desact/field-error";
import { useQuery } from "@tanstack/react-query";
import { UserRemove01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { Label } from "@/components/desact/label";
import { Textarea } from "@/components/desact/textarea";
import { Switch } from "@/components/desact/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/desact/select";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type {
  LeaverReassignment,
  TerminationImpactDTO,
  TerminationReason,
} from "@/api/modules/users/clients/hrisApiUsersClient";
import {
  hasLeaverDecisions,
  LeaverDecisionsStep,
  NO_REASSIGNMENT,
  type LeaverReassignmentChoice,
} from "./LeaverDecisionsStep";
import { DatePicker } from "@/components/ui/DatePicker";
import { dateToISO, useDateFormatter } from "@/lib/date";
import { RequiredLabel, OptionalMark } from "@/components/ui/RequiredLabel";
import { InlineAlert } from "@/components/desact/alert";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";

const REASONS = [
  { id: "VOLUNTARY", labelKey: "profile.terminate.reasons.voluntary" },
  { id: "INVOLUNTARY", labelKey: "profile.terminate.reasons.involuntary" },
  { id: "END_OF_CONTRACT", labelKey: "profile.terminate.reasons.endOfContract" },
] as const satisfies readonly { id: TerminationReason; labelKey: string }[];

/**
 * Today in the reader's own day — not `toISOString()`, which is UTC and makes the default last working day yesterday
 * east of Greenwich. The backend defaults an omitted `lastWorkingDay` to the company's today.
 */
const today = () => dateToISO(new Date());

export type TerminateSubmission = {
  lastWorkingDay: string;
  reason: TerminationReason;
  rehireEligible: boolean;
  /** The company is sorry to lose them — the regrettable split of turnover in reports. */
  regrettable: boolean;
  note: string | null;
  /** Whom the leaver's decisions go to; a null group goes to its default. */
  reassign: LeaverReassignment;
  /** Nobody is told until it is announced, or until it takes effect. */
  confidential: boolean;
  /** The walk-out: sign-in ends now, everything else on its date. */
  endAccessNow: boolean;
};

export interface TerminateEmploymentModalProps {
  isOpen: boolean;
  userId: string;
  fullName: string;
  isLoading?: boolean;
  errorMessage?: string | null;
  onCancelAction: () => void;
  onConfirmAction: (values: TerminateSubmission) => void;
}

/**
 * Termination is not a flag — it revokes access, ends time-off policies and moves the person's
 * reports. The dialog fetches that impact and states it before the button is pressed.
 */
export const TerminateEmploymentModal: FC<TerminateEmploymentModalProps> = ({
  isOpen,
  userId,
  fullName,
  isLoading = false,
  errorMessage,
  onCancelAction,
  onConfirmAction,
}) => {
  const t = useTranslations("organization");
  const formatDisplayDate = useDateFormatter();
  const tCommon = useTranslations("common");
  const { internalApiClient } = useAppDataContext();

  const [lastWorkingDay, setLastWorkingDay] = useState(today);
  const [reason, setReason] = useState<TerminationReason>("VOLUNTARY");
  const [rehireEligible, setRehireEligible] = useState(true);
  const [regrettable, setRegrettable] = useState(false);
  const [note, setNote] = useState("");
  const [reassign, setReassign] = useState<LeaverReassignmentChoice>(NO_REASSIGNMENT);
  const [confidential, setConfidential] = useState(false);
  const [endAccessNow, setEndAccessNow] = useState(false);
  const [tried, setTried] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTried(false);
    setLastWorkingDay(today());
    setReason("VOLUNTARY");
    setRehireEligible(true);
    setRegrettable(false);
    setNote("");
    setReassign(NO_REASSIGNMENT);
    setConfidential(false);
    setEndAccessNow(false);
  }, [isOpen]);

  const dirty =
    lastWorkingDay !== today()
    || reason !== "VOLUNTARY"
    || !rehireEligible
    || regrettable
    || note.trim() !== ""
    || reassign !== NO_REASSIGNMENT
    || confidential
    || endAccessNow;
  const discard = useConfirmDiscard({ dirty, busy: isLoading, onClose: onCancelAction });

  const { data: impact, isLoading: impactLoading } = useQuery<TerminationImpactDTO>({
    queryKey: ["TERMINATION_IMPACT", userId, lastWorkingDay],
    enabled: isOpen,
    queryFn: () =>
      internalApiClient.get<TerminationImpactDTO>(
        `/users/${userId}/termination-impact${lastWorkingDay ? `?lastWorkingDay=${lastWorkingDay}` : ""}`,
      ),
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;
    setTried(true);
    if (!lastWorkingDay) return;

    onConfirmAction({
      lastWorkingDay,
      reason,
      rehireEligible,
      regrettable,
      note: note.trim() || null,
      reassign: {
        requestsTo: reassign.requestsTo?.id ?? null,
        tasksTo: reassign.tasksTo?.id ?? null,
        policiesTo: reassign.policiesTo?.id ?? null,
        processesTo: reassign.processesTo?.id ?? null,
      },
      confidential,
      endAccessNow,
    });
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && discard.requestClose()}>
        <DialogContent hideClose className="sm:max-w-xl">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-control bg-subtle text-secondary">
                <Icon icon={UserRemove01Icon} />
              </span>
              <div>
                <DialogTitle>{t("profile.header.terminate")}</DialogTitle>
                <DialogDescription>
                  {t("profile.terminate.description", { name: fullName })}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <FormError message={errorMessage} />

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <RequiredLabel htmlFor="last-working-day" required>{tCommon("scheduledChanges.lastWorkingDay")}</RequiredLabel>
                <DatePicker clearable={false}
                  id="last-working-day"
                  value={lastWorkingDay}
                  disabled={isLoading}
                  onChange={setLastWorkingDay}
                />
                <FieldError>{tried && !lastWorkingDay ? tCommon("validation.required") : null}</FieldError>
              </div>

              <div className="space-y-2">
                <Label>{t("profile.access.reason")}</Label>
                <Select
                  value={reason}
                  onValueChange={(v) => setReason(v as TerminationReason)}
                  disabled={isLoading}
                >
                  <SelectTrigger>
                    <SelectValue/>
                  </SelectTrigger>
                  <SelectContent>
                    {REASONS.map((r) => (
                      <SelectItem key={r.id} value={r.id}>{t(r.labelKey)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-control border border-divider px-3 py-2.5">
              <div>
                <Label htmlFor="rehire-eligible" className="text-body">{t("profile.terminate.rehire")}</Label>
                <p className="text-hint text-tertiary">
                  {t("profile.terminate.rehireHint")}
                </p>
              </div>
              <Switch
                id="rehire-eligible"
                checked={rehireEligible}
                disabled={isLoading}
                onCheckedChange={setRehireEligible}
              />
            </div>

            {/* Decided at the moment of leaving, by the same person; without it the
                regrettable turnover rate is always zero. */}
            <div className="flex items-center justify-between rounded-control border border-divider px-3 py-2.5">
              <div>
                <Label htmlFor="regrettable" className="text-body">{t("profile.terminate.regrettable")}</Label>
                <p className="text-hint text-tertiary">
                  {t("profile.terminate.regrettableHint")}
                </p>
              </div>
              <Switch
                id="regrettable"
                checked={regrettable}
                disabled={isLoading}
                onCheckedChange={setRegrettable}
              />
            </div>

            {/* Who is told and when access ends: decided now, with the termination, not after it. */}
            <div className="flex items-center justify-between gap-4 rounded-control border border-divider px-3 py-2.5">
              <div>
                <Label htmlFor="termination-confidential" className="text-body">{t("profile.terminate.confidential")}</Label>
                <p className="text-hint text-tertiary">{t("profile.terminate.confidentialHint")}</p>
              </div>
              <Switch
                id="termination-confidential"
                checked={confidential}
                disabled={isLoading}
                onCheckedChange={setConfidential}
              />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-control border border-divider px-3 py-2.5">
              <div>
                <Label htmlFor="termination-end-access" className="text-body">{t("profile.terminate.endAccessNow")}</Label>
                <p className="text-hint text-tertiary">{t("profile.terminate.endAccessNowHint")}</p>
              </div>
              <Switch
                id="termination-end-access"
                checked={endAccessNow}
                disabled={isLoading}
                onCheckedChange={setEndAccessNow}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="termination-note">{t("profile.terminate.note")}<OptionalMark /></Label>
              <Textarea
                id="termination-note"
                rows={2}
                value={note}
                disabled={isLoading}
                onChange={(e) => setNote(e.currentTarget.value)}
              />
            </div>

            {hasLeaverDecisions(impact?.decisions) && (
              <LeaverDecisionsStep
                fullName={fullName}
                decisions={impact.decisions}
                value={reassign}
                onChange={setReassign}
                disabled={isLoading}
              />
            )}

            <InlineAlert tone="pending">
              <p className="mb-1.5 text-body font-medium text-status-pending-text">{t("profile.terminate.impactTitle")}</p>
              {impactLoading ? (
                <p className="text-body text-status-pending-text">{t("profile.terminate.checking")}</p>
              ) : (
                <ul className="space-y-1 text-body text-status-pending-text">
                  {/* The change lands the day after the last working day, so a last day of today reads "the end of
                      today", not "now". */}
                  {impact?.effectiveOn && impact.effectiveOn >= today() && endAccessNow ? (
                    <li>
                      {t.rich("profile.terminate.impact.accessNow", {
                        date: formatDisplayDate(impact.effectiveOn, { style: "medium" }),
                        b: (chunks) => <strong>{chunks}</strong>,
                      })}
                    </li>
                  ) : impact?.effectiveOn && impact.effectiveOn >= today() ? (
                    <li>
                      {t.rich("profile.terminate.impact.until", {
                        date: formatDisplayDate(impact.effectiveOn, { style: "medium" }),
                        b: (chunks) => <strong>{chunks}</strong>,
                      })}
                    </li>
                  ) : (
                    <li>{t("profile.terminate.impact.now")}</li>
                  )}
                  {/* With the effects applied at once there is nothing left to hold: the server announces it. */}
                  {confidential && impact?.effectiveOn && impact.effectiveOn >= today() ? (
                    <li>
                      {t.rich("profile.terminate.impact.confidential", {
                        date: formatDisplayDate(impact.effectiveOn, { style: "medium" }),
                        b: (chunks) => <strong>{chunks}</strong>,
                      })}
                    </li>
                  ) : null}
                  <li>{t("profile.terminate.impact.roles", { count: impact?.rolesToRevoke ?? 0 })}</li>
                  <li>{t("profile.terminate.impact.policies", { count: impact?.policyAssignmentsToEnd ?? 0 })}</li>
                  {(impact?.directReportsToReassign ?? 0) > 0 ? (
                    <li>
                      {impact?.reportsMoveTo
                        ? t.rich("profile.terminate.impact.reports", {
                          count: impact.directReportsToReassign,
                          manager: impact.reportsMoveTo.name,
                          b: (chunks) => <strong>{chunks}</strong>,
                        })
                        : t.rich("profile.terminate.impact.reportsNoManager", {
                          count: impact?.directReportsToReassign ?? 0,
                          b: (chunks) => <strong>{chunks}</strong>,
                        })}
                    </li>
                  ) : null}
                  {(impact?.requestsAwaitingTheirDecision ?? 0) > 0 ? (
                    <li>{t("profile.terminate.impact.requests", { count: impact?.requestsAwaitingTheirDecision ?? 0 })}</li>
                  ) : null}
                  {(impact?.approvedLeaveAfterLastDay ?? 0) > 0 ? (
                    <li>{t("profile.terminate.impact.absences", { count: impact?.approvedLeaveAfterLastDay ?? 0 })}</li>
                  ) : null}
                </ul>
              )}
            </InlineAlert>

            <DialogFooter>
              <Button type="button" variant="secondary" disabled={isLoading} onClick={discard.requestClose}>
                {tCommon("actions.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                variant="destructive-confirm"
              >
                {isLoading ? t("profile.terminate.terminating") : t("profile.terminate.confirm")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmCancelModal {...discard.confirmProps} />
    </>
  );
};
