"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { FormError } from "@/components/feedback/FormError";
import { useCreateDepartment } from "@/components/modules/settings/modules/departments/hooks/useCreateDepartment/useCreateDepartment";
import { SettingsField } from "@/components/ui/SettingsSheet";
import { UserPickerField, type PickedUser } from "@/components/ui/UserPickerField/UserPickerField";
import { messageForError } from "@/lib/errors/errorMessages";
import type { DepartmentTreeNode } from "@/models/departments";
import { DepartmentPicker } from "./tree";

type Props = {
  tree: DepartmentTreeNode[];
  /** Already picked: the department whose + was pressed. */
  parentId: string | null;
  onClose: () => void;
  onAdded: (parentId: string | null) => void;
};

/** Mounted while open. */
export const AddDepartmentDialog: React.FC<Props> = ({ tree, parentId: given, onClose, onAdded }) => {
  const t = useTranslations("structure.departments");
  const tShared = useTranslations("structure.shared");
  const tCommon = useTranslations("common");
  const id = React.useId();
  const create = useCreateDepartment();
  const [name, setName] = React.useState("");
  const [lead, setLead] = React.useState<PickedUser | null>(null);
  const [parentId, setParentId] = React.useState(given);
  const [tried, setTried] = React.useState(false);
  const nameError = tried && !name.trim() ? tShared("nameRequired") : null;

  const dirty = name.trim() !== "" || lead !== null || parentId !== given;
  const close = () => {
    if (!create.isPending) onClose();
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    // A dialog's form is inside the page's in React's tree, though not in the document's.
    event.stopPropagation();
    setTried(true);
    if (!name.trim() || create.isPending) return;
    create.mutate(
      { name: name.trim(), leadId: lead?.id ?? null, parentId },
      { onSuccess: () => { onAdded(parentId); onClose(); } },
    );
  };

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent unsaved={dirty} size="lg" aria-describedby={undefined}>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{t("create.title")}</DialogTitle>
          </DialogHeader>
          <SettingsField label={tCommon("fields.name")} htmlFor={`${id}-name`} error={nameError} required>
            <Input
              id={`${id}-name`}
              value={name}
              maxLength={255}
              placeholder={t("create.namePlaceholder")}
              onChange={(event) => setName(event.target.value)}
              aria-required
              aria-invalid={Boolean(nameError) || undefined}
              disabled={create.isPending}
              autoFocus
            />
          </SettingsField>
          <SettingsField label={t("lead")} required={false} htmlFor={`${id}-lead`}>
            <UserPickerField id={`${id}-lead`} value={lead} onChange={setLead} disabled={create.isPending} />
          </SettingsField>
          <SettingsField label={t("labels.parent")} required={false} htmlFor={`${id}-parent`}>
            <DepartmentPicker
              id={`${id}-parent`}
              tree={tree}
              value={parentId}
              onChange={setParentId}
              disabled={create.isPending}
            />
          </SettingsField>
          <FormError message={create.error ? messageForError(create.error) : null} />
          <DialogFooter>
            <DialogCancel type="button" variant="secondary" disabled={create.isPending} onClick={close}>
              {tCommon("actions.cancel")}
            </DialogCancel>
            <Button type="submit" loading={create.isPending}>{t("create.title")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
