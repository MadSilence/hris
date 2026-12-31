"use client";

import { FC, useState } from "react";
import { useTranslations } from "next-intl";
import { FormError } from "@/components/feedback/FormError";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import {
  UpsertRoleNameForm,
  UpsertRoleNameFormValues
} from "@/components/modules/settings/modules/roles/dialogs/UpsertRoleNameForm";

type Mode = "rename" | "duplicate";

export interface UpsertRoleNameModalProps {
  isOpen: boolean;
  isLoading?: boolean;
  errorMessage?: string;
  mode: Mode;
  initialName: string;
  initialDescription?: string;
  takenNames?: string[];
  onCancelAction: () => void;
  onConfirmAction: (values: UpsertRoleNameFormValues) => void | Promise<void>;
}

export const UpsertRoleNameModal: FC<UpsertRoleNameModalProps> = ({
  isOpen,
  isLoading = false,
  errorMessage,
  mode,
  initialName,
  initialDescription,
  takenNames = [],
  onCancelAction,
  onConfirmAction,
}) => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const [isDirty, setIsDirty] = useState(false);
  const rename = mode === "rename";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isLoading && onCancelAction()}>
      <DialogContent unsaved={isDirty} hideClose className="sm:max-w-[480px]" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{t(rename ? "roles.upsert.renameTitle" : "roles.upsert.duplicateTitle")}</DialogTitle>
        </DialogHeader>

        <FormError message={errorMessage} />

        <UpsertRoleNameForm
          isLoading={isLoading}
          initialName={initialName}
          initialDescription={initialDescription}
          // A duplicate carries the source description over untouched, so the field is only
          // offered when editing an existing role.
          showDescription={rename}
          takenNames={takenNames}
          blockUnchanged={rename}
          submitText={tCommon(rename ? "actions.save" : "actions.duplicate")}
          onCancelAction={onCancelAction}
          onDirtyChangeAction={setIsDirty}
          onSubmitAction={onConfirmAction}
        />
      </DialogContent>
    </Dialog>
  );
};
