"use client";

import { FC, useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/desact/alert-dialog";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Label } from "@/components/desact/label";
import { FormError } from "@/components/feedback/FormError";
import { UserPickerField, type PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { messageForCode } from "@/lib/errors/errorMessages";
import type { PersonDeleteImpactDTO } from "@/api/modules/users/clients/hrisApiUsersClient";

type Props = {
  isOpen: boolean;
  userId: string;
  firstName: string;
  fullName: string;
  isBusy: boolean;
  error: string | null;
  /** `approverStepsTo` takes the approval steps that name the person; null when no policy does. */
  onConfirm: (approverStepsTo: string | null) => void;
  onClose: () => void;
};

/** What also goes with the profile, each said only when there is any. */
const DELETED_COUNTS = [
  "reviews", "notes", "attendanceEntries", "formAnswers", "fieldValues", "hubAgreements", "privateReports",
] as const;

/**
 * Delete removes the profile with its history. The dialog states what goes, stays and moves (counts from the server),
 * asks who takes the approval steps that name the person, and says up front when the delete will be refused (yourself,
 * the last System Owner).
 */
export const DeleteProfileModal: FC<Props> = ({
  isOpen, userId, firstName, fullName, isBusy, error, onConfirm, onClose,
}) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const { internalApiClient } = useAppDataContext();
  const fieldId = useId();
  const [successor, setSuccessor] = useState<PickedUser | null>(null);
  const [tried, setTried] = useState(false);
  const { data: impact, isLoading, isError } = useQuery<PersonDeleteImpactDTO>({
    queryKey: ["PERSON_DELETE_IMPACT", userId],
    enabled: isOpen,
    staleTime: 0,
    retry: 1,
    queryFn: () => internalApiClient.get<PersonDeleteImpactDTO>(`/users/${userId}/delete-impact`),
  });

  const steps = impact?.approverInPolicies ?? [];
  const asks = !impact?.refusal && steps.length > 0;
  const confirm = () => {
    setTried(true);
    if (asks && (!successor || successor.id === userId)) return;
    onConfirm(asks ? (successor?.id ?? null) : null);
  };

  // A profile with nothing attached has nothing to list: one line says what Delete does.
  const empty = Boolean(impact) && !impact?.refusal && !asks && [
    impact?.timeOffRequests, impact?.balances, impact?.policyAssignments, impact?.assignmentRecords,
    impact?.jobHistoryEntries, impact?.documentsToTrash, impact?.processesDeleted, impact?.approvalsSignedForOthers,
    impact?.directReports, impact?.salaryChanges, impact?.payPeriods,
    impact?.reviews, impact?.notes, impact?.attendanceEntries, impact?.formAnswers, impact?.fieldValues,
    impact?.hubAgreements, impact?.privateReports,
  ].every((n) => !n);

  const refusal = impact?.refusal
    ? messageForCode(impact.refusal)
    : null;

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => { if (!open && !isBusy) onClose(); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("profile.header.deleteProfile")}</AlertDialogTitle>
          <AlertDialogDescription>
            {empty ? t("profile.delete.emptyDescription", { name: fullName }) : (
              t.rich("profile.delete.description", { name: fullName, b: (chunks) => <strong>{chunks}</strong> })
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {empty ? null : isLoading ? (
          <p className="m-0 text-body text-tertiary">{t("profile.delete.checking")}</p>
        ) : isError || !impact ? (
          <p className="m-0 text-body text-tertiary">{t("profile.delete.checkFailed")}</p>
        ) : (
          <div className="space-y-2 text-body">
            <p className="m-0 font-medium">{t("profile.delete.deletedTitle")}</p>
            <ul className="m-0 list-disc space-y-0.5 pl-5 text-tertiary">
              <li>{t("profile.delete.requestsAndBalances", { requests: impact.timeOffRequests, balances: impact.balances })}</li>
              <li>
                {t("profile.delete.assignments", {
                  policyAssignments: impact.policyAssignments,
                  assignmentRecords: impact.assignmentRecords,
                  jobHistory: impact.jobHistoryEntries,
                })}
              </li>
              <li>{t("profile.delete.processes", { count: impact.processesDeleted })}</li>
              {(impact.salaryChanges ?? 0) > 0 || (impact.payPeriods ?? 0) > 0 ? (
                <li>{t("profile.delete.salary", { changes: impact.salaryChanges ?? 0, periods: impact.payPeriods ?? 0 })}</li>
              ) : null}
              {DELETED_COUNTS.filter((key) => impact[key] > 0).map((key) => (
                <li key={key}>{t(`profile.delete.${key}`, { count: impact[key] })}</li>
              ))}
            </ul>
            <p className="m-0 font-medium">{t("profile.delete.keptTitle")}</p>
            <ul className="m-0 list-disc space-y-0.5 pl-5 text-tertiary">
              <li>{t("profile.delete.documents", { count: impact.documentsToTrash })}</li>
              <li>{t("profile.delete.approvals", { count: impact.approvalsSignedForOthers })}</li>
              <li>{t("profile.delete.journal")}</li>
            </ul>
            {impact.directReports > 0 ? (
              <p className="m-0 text-tertiary">
                {impact.reportsMoveTo
                  ? t("profile.delete.reportsMove", { count: impact.directReports, manager: impact.reportsMoveTo })
                  : t("profile.delete.reportsLeft", { count: impact.directReports })}
              </p>
            ) : null}
          </div>
        )}

        {asks ? (
          <div className="rounded-card bg-mist p-4">
            <p className="m-0 text-body font-medium text-primary">{t("profile.delete.stepsTitle", { name: firstName })}</p>
            <p className="mt-1 mb-3 text-label font-normal text-secondary">
              {t("profile.delete.stepsIn", {
                policies: new Intl.ListFormat(locale, { type: "conjunction" }).format(steps),
                waiting: impact?.approverRequestsWaiting ?? 0,
              })}
            </p>
            <Label htmlFor={fieldId} className="mb-1.5 text-label font-medium text-secondary">{t("profile.delete.stepsTo")}</Label>
            <UserPickerField id={fieldId} value={successor} onChange={setSuccessor} disabled={isBusy} />
            <FieldError>
              {tried && !successor ? t("profile.delete.stepsPick") : successor?.id === userId ? t("profile.delete.stepsSelf") : null}
            </FieldError>
          </div>
        ) : null}

        <FormError message={refusal ?? error} />

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isBusy}>{tCommon("actions.cancel")}</AlertDialogCancel>
          {/* Refused: the reason is on screen above, and Delete is hidden, not greyed. */}
          {!refusal && (
            <Button type="button"
              variant="destructive-confirm"
              disabled={isBusy || isLoading}
              onClick={confirm}
            >
              {isBusy ? tCommon("actions.deleting") : tCommon("actions.delete")}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
