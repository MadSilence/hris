"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import type { TimeOffPolicyAssignment } from "@/models/timeOff";
import { useEndTimeOffPolicyAssignment } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useEndTimeOffPolicyAssignment";
import { SettingsField } from "@/components/modules/settings/shared/SettingsSheet";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { DatePicker } from "@/components/ui/DatePicker";
import { dateToISO } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";

/** Takes people off the policy after a last day. Mounted while open. */
export const RemovePeopleDialog: FC<{
  policyId: string;
  policyName: string;
  people: TimeOffPolicyAssignment[];
  onDone: () => void;
  onClose: () => void;
}> = ({ policyId, policyName, people, onDone, onClose }) => {
  const t = useTranslations("timeOff.policyPeople");
  const end = useEndTimeOffPolicyAssignment();
  const [lastDay, setLastDay] = useState(() => dateToISO(new Date()));
  /** Whom a run that stopped half-way has left. */
  const [left, setLeft] = useState(people);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remove = async () => {
    setError(null);
    setRunning(true);
    const failed: TimeOffPolicyAssignment[] = [];
    let message: string | null = null;
    for (const one of left) {
      try {
        await end.mutateAsync({ assignmentId: one.id, policyId, effectiveTo: lastDay || null });
      } catch (failure) {
        failed.push(one);
        message ??= messageForError(failure);
      }
    }
    setRunning(false);
    if (failed.length === 0) onDone();
    else {
      setLeft(failed);
      setError(message);
    }
  };

  return (
    <ConfirmActionModal
      isOpen
      title={t("remove.title", { count: left.length, name: left[0]?.person?.name ?? t("unnamed"), policy: policyName })}
      description={t("remove.text", { count: left.length, policy: policyName })}
      confirmLabel={t("remove.confirm")}
      isLoading={running}
      errorMessage={error}
      onConfirmAction={remove}
      onCancelAction={onClose}
    >
      <SettingsField label={t("remove.lastDay")}>
        <DatePicker ariaLabel={t("remove.lastDay")} value={lastDay} onChange={setLastDay} />
      </SettingsField>
    </ConfirmActionModal>
  );
};
