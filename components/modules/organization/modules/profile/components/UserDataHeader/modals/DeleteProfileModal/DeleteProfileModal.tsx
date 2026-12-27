"use client";

import { FC, useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import {
  Calendar03Icon,
  Chart01Icon,
  CheckListIcon,
  Clock01Icon,
  File02Icon,
  Money03Icon,
  Note01Icon,
  StarIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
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
import { Icon } from "@/components/desact/icon";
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

type Line = { icon: IconSvgElement; text: string };

/**
 * Delete removes the profile with its history. The window says what goes with it, a line for each thing there is any of,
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

  const goes: Line[] = !impact ? [] : [
    impact.documentsToTrash > 0 && { icon: File02Icon, text: t("profile.delete.documents", { count: impact.documentsToTrash }) },
    impact.timeOffRequests > 0 && { icon: Calendar03Icon, text: t("profile.delete.timeOff", { count: impact.timeOffRequests }) },
    ((impact.salaryChanges ?? 0) > 0 || (impact.payPeriods ?? 0) > 0) && { icon: Money03Icon, text: t("profile.delete.salary") },
    impact.notes > 0 && { icon: Note01Icon, text: t("profile.delete.notes", { count: impact.notes }) },
    impact.attendanceEntries > 0 && { icon: Clock01Icon, text: t("profile.delete.attendance") },
    impact.reviews > 0 && { icon: StarIcon, text: t("profile.delete.reviews", { count: impact.reviews }) },
    impact.formAnswers > 0 && { icon: CheckListIcon, text: t("profile.delete.formAnswers", { count: impact.formAnswers }) },
    impact.privateReports > 0 && { icon: Chart01Icon, text: t("profile.delete.privateReports", { count: impact.privateReports }) },
  ].filter((line): line is Line => Boolean(line));

  const refusal = impact?.refusal
    ? messageForCode(impact.refusal)
    : null;

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => { if (!open && !isBusy) onClose(); }}>
      <AlertDialogContent className="sm:max-w-[400px]">
        <AlertDialogHeader>
          <AlertDialogTitle>{t("profile.delete.title", { name: fullName })}</AlertDialogTitle>
          <AlertDialogDescription>
            {t(!refusal && goes.length > 0 ? "profile.delete.lead" : "profile.delete.leadAlone")}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {isLoading ? (
          <p className="m-0 text-body text-tertiary">{t("profile.delete.checking")}</p>
        ) : isError ? (
          <p className="m-0 text-body text-tertiary">{t("profile.delete.checkFailed")}</p>
        ) : !refusal && goes.length > 0 ? (
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-body text-primary">
            {goes.map(({ icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon icon={icon} size="sm" className="shrink-0 text-tertiary" />
                {text}
              </li>
            ))}
          </ul>
        ) : null}
        {!refusal && impact && impact.directReports > 0 ? (
          <p className="m-0 text-body text-tertiary">
            {impact.reportsMoveTo
              ? t("profile.delete.reportsMove", { count: impact.directReports, manager: impact.reportsMoveTo })
              : t("profile.delete.reportsLeft", { count: impact.directReports })}
          </p>
        ) : null}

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
              {isBusy ? tCommon("actions.deleting") : t("profile.header.deleteProfile")}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
