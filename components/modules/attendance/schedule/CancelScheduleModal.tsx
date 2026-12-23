"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { useCancelWorkSchedule } from "@/components/modules/attendance/hooks";
import { useDateFormatter } from "@/lib/date";
import { showSuccess } from "@/lib/errors/errorToast";
import { messageForError } from "@/lib/errors/errorMessages";
import type { WorkSchedule } from "@/models/attendance";

/** Asks before canceling a work schedule that has not started. */
export const CancelScheduleModal: FC<{ userId: string; schedule: WorkSchedule | null; onClose: () => void }> = ({
  userId,
  schedule,
  onClose,
}) => {
  const t = useTranslations("attendance");
  const formatDate = useDateFormatter();
  const cancel = useCancelWorkSchedule();
  return (
    <ConfirmActionModal
      isOpen={schedule !== null}
      title={t("schedule.cancelTitle", { date: schedule ? formatDate(schedule.effectiveFrom, { style: "medium" }) : "" })}
      description={t("schedule.cancelText")}
      confirmLabel={t("schedule.cancel")}
      cancelLabel={t("schedule.keep")}
      destructive
      onCancelAction={onClose}
      onRunAction={async () => {
        if (!schedule) return null;
        try {
          await cancel.mutateAsync({ userId, scheduleId: schedule.id });
        } catch (caught) {
          return messageForError(caught);
        }
        showSuccess(t("schedule.canceled"));
        onClose();
        return null;
      }}
    />
  );
};
