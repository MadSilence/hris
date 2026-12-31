"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { messageForError } from "@/lib/errors/errorMessages";
import { useRemoveUserFromRoleAction } from "../hooks/Role/useRemoveUserFromRoleAction/useRemoveUserFromRoleAction";

/** Asked, unlike any other role taken: it logs the reader out, so there is no moment left to undo it in. */
export const GiveUpOwnerDialog: React.FC<{ roleId: string; userId: string; onClose: () => void }> = ({ roleId, userId, onClose }) => {
  const t = useTranslations("settings");
  const remove = useRemoveUserFromRoleAction();
  return (
    <ConfirmActionModal
      isOpen
      title={t("roles.removeUser.title")}
      description={t("roles.removeUser.body")}
      confirmLabel={t("roles.removeUser.confirm")}
      destructive
      isLoading={remove.isPending}
      errorMessage={remove.error ? messageForError(remove.error) : undefined}
      onConfirmAction={async () => {
        try {
          await remove.mutateAsync({ userId, roleId });
          onClose();
        } catch {
          // Said inside the dialog.
        }
      }}
      onCancelAction={onClose}
    />
  );
};
