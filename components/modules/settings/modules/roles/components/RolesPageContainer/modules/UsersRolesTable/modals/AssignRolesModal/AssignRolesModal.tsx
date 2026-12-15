"use client";

import { FC, useState, useRef } from "react";
import { useTranslations } from "next-intl";
import { FormError } from "@/components/feedback/FormError";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, } from "@/components/desact/dialog";
import { Role } from "@/models/role/Role";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import {
  AssignRolesForm,
  AssignRolesFormValues,
  AssignRolesTarget
} from "@/components/modules/settings/modules/roles/components/RolesPageContainer/modules/UsersRolesTable/modals/AssignRolesForm";

export interface AssignRolesModalProps {
  isOpen: boolean;
  isLoading?: boolean;
  errorMessage?: string;
  user: AssignRolesTarget | null;
  allRoles: Role[];
  onCancelAction: () => void;
  onApplyAction: (userId: string, roleIds: string[]) => void | Promise<void>;
}

export const AssignRolesModal: FC<AssignRolesModalProps> = ({
  isOpen,
  isLoading = false,
  errorMessage,
  user,
  allRoles,
  onCancelAction,
  onApplyAction,
}) => {
  const t = useTranslations("settings");
  const [isDirty, setIsDirty] = useState(false);
  const leaveFormRef = useRef<HTMLDivElement>(null);
  const [isConfirmCancelOpen, setIsConfirmCancelOpen] = useState(false);

  const requestClose = () => {
    if (isLoading) return;

    if (isDirty) {
      setIsConfirmCancelOpen(true);
      return;
    }

    onCancelAction();
  };

  const confirmClose = () => {
    setIsConfirmCancelOpen(false);
    onCancelAction();
  };

  const handleSubmit = (values: AssignRolesFormValues) => {
    if (!user) return;

    return onApplyAction(user.id, values.roleIds);
  };

  return (
    <>
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) requestClose();
        }}
      >
        <DialogContent ref={leaveFormRef}
          className="sm:max-w-xl max-h-[80vh] overflow-y-auto p-8"
          hideClose
        >
          <DialogHeader>
            <DialogTitle>{t("roles.assign.title")}</DialogTitle>
            <DialogDescription>
              {t("roles.assign.description")}
            </DialogDescription>
          </DialogHeader>

          {errorMessage && (
            <FormError message={errorMessage} />
          )}

          <AssignRolesForm
            isLoading={isLoading}
            user={user}
            allRoles={allRoles}
            onCancelAction={requestClose}
            onDirtyChangeAction={setIsDirty}
            onSubmitAction={handleSubmit}
          />
        </DialogContent>
      </Dialog>

      <ConfirmCancelModal
        onSaveAction={() => submitFormIn(leaveFormRef)}
        isOpen={isConfirmCancelOpen}
        onCancelAction={() => setIsConfirmCancelOpen(false)}
        onConfirmAction={confirmClose}
      />
    </>
  );
};
