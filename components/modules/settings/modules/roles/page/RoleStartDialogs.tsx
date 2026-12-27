"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Label } from "@/components/desact/label";
import { FormError } from "@/components/feedback/FormError";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { DatePicker } from "@/components/ui/DatePicker";
import { dateToISO, useDateFormatter, localToday } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import type { Role } from "@/models/role/Role";
import type { RoleStart } from "@/models/role/RoleStart";
import { useCancelRoleStart, useMoveRoleStart } from "../hooks/useRoleStarts";

type Props = { role: Role; start: RoleStart; onClose: () => void };

/** Another first day for a role that has not started. Mounted while open. */
export const MoveRoleStartDialog: React.FC<Props> = ({ role, start, onClose }) => {
  const t = useTranslations("roles.people");
  const tCommon = useTranslations("common");
  const formatDate = useDateFormatter();
  const move = useMoveRoleStart();
  const [from, setFrom] = React.useState(start.from);
  const [tried, setTried] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const tomorrow = localToday();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const save = async () => {
    setTried(true);
    if (!from) return;
    setError(null);
    try {
      await move.mutateAsync({ roleId: role.id, userId: start.userId, from });
      showSuccess(t("starts.moved", { name: start.name, date: formatDate(from, { style: "medium" }) }));
      onClose();
    } catch (failure) {
      setError(messageForError(failure));
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !move.isPending) onClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("starts.changeTitle")}</DialogTitle>
          <DialogDescription>{t("starts.changeLine", { name: start.name, role: role.name })}</DialogDescription>
        </DialogHeader>
        <form noValidate className="flex flex-col gap-5" onSubmit={(event) => { event.preventDefault(); void save(); }}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="role-start-from">{t("starts.firstDay")}</Label>
            <DatePicker id="role-start-from" value={from} onChange={setFrom} min={dateToISO(tomorrow)} max={start.until ?? undefined} withWeekday clearable={false} />
            <FieldError>{tried && !from ? t("starts.firstDayRequired") : null}</FieldError>
          </div>
          <FormError message={error} />
          <DialogFooter>
            <DialogCancel onClick={onClose}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="submit" loading={move.isPending}>{t("starts.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

/** The role is not given after all. Mounted while open. */
export const CancelRoleStartDialog: React.FC<Props> = ({ role, start, onClose }) => {
  const t = useTranslations("roles.people");
  const formatDate = useDateFormatter();
  const cancel = useCancelRoleStart();
  return (
    <ConfirmActionModal
      isOpen
      title={t("starts.cancelTitle", { name: start.name, role: role.name })}
      description={t("starts.cancelLine", { date: formatDate(start.from, { style: "medium" }) })}
      confirmLabel={t("starts.cancelConfirm")}
      cancelLabel={t("starts.keep")}
      destructive
      onCancelAction={onClose}
      onRunAction={async () => {
        try {
          await cancel.mutateAsync({ roleId: role.id, userId: start.userId });
        } catch (failure) {
          return messageForError(failure);
        }
        showSuccess(t("starts.canceled"));
        onClose();
        return null;
      }}
    />
  );
};
