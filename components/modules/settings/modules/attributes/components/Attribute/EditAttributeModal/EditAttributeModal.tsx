"use client";

import { FC, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { FormError } from "@/components/feedback/FormError";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { Attribute, AttributePatch } from "@/models/attribute/Attribute";
import { AttributeGroup } from "@/models/attribute/AttributeGroup";
import { AttributeOptions } from "@/components/modules/settings/modules/attributes/components/AttributeOptions";

type EditAttributeModalProps = {
  attribute: Attribute | null;
  groups?: AttributeGroup[];
  isOpen: boolean;
  /**
   * Resolves `false` when the save was refused — the modal then stays open with what was typed and
   * shows `errorMessage`. Anything else closes it.
   */
  onSaveAction: (id: string, patch: AttributePatch) => boolean | void | Promise<boolean | void>;
  isSaving?: boolean;
  /** A refusal of the last save (a stale version, a name collision…), shown inside the form. */
  errorMessage?: string | null;
  onRequestCloseAction: () => void;
};

/**
 * Edit an attribute in a modal around the shared AttributeOptions editor, which owns its own Save/Cancel.
 * Waits for the save's answer and closes only on success, so a refusal keeps what was typed.
 */
export const EditAttributeModal: FC<EditAttributeModalProps> = ({
  attribute,
  groups,
  isOpen,
  onSaveAction,
  isSaving = false,
  errorMessage,
  onRequestCloseAction,
}) => {
  const t = useTranslations("settings.attributes.editModal");
  const draftRef = useRef<AttributePatch>({});

  const [isDirty, setIsDirty] = useState(false);
  const discard = useConfirmDiscard({
    dirty: isDirty,
    busy: isSaving,
    onClose: () => {
      draftRef.current = {};
      onRequestCloseAction();
    },
  });
  const requestClose = discard.requestClose;
  const save = async () => {
    if (!attribute) return false;
    return (await onSaveAction(attribute.id, draftRef.current)) !== false;
  };

  return (
    <>
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) requestClose();
        }}
      >
        <DialogContent
          hideClose
          className="flex h-[min(85vh,44rem)] flex-col gap-4 overflow-hidden sm:max-w-2xl"
        >
          <DialogHeader>
            <div className="flex items-center gap-3 text-left">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-popover bg-mist text-secondary">
                <Icon icon={PencilEdit02Icon} />
              </span>
              <div className="space-y-1">
                <DialogTitle>{t("title")}</DialogTitle>
                <DialogDescription>
                  {attribute ? attribute.name : t("description")}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {errorMessage && <FormError message={errorMessage} />}

          {attribute && (
            <AttributeOptions
              key={attribute.id}
              attribute={attribute}
              groups={groups}
              isPreset={!!attribute.isSystem}
              isSaving={isSaving}
              onChange={(patch) => {
                // The editor hands over its whole patch on every save. Replaced, not merged: after a
                // refused save a field put back to its original value must not ride along from the
                // previous attempt.
                draftRef.current = patch;
              }}
              onSave={async () => {
                if (await save()) discard.confirmProps.onConfirmAction();
              }}
              onCancel={requestClose}
              onDirtyChange={setIsDirty}
            />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmCancelModal {...discard.confirmProps} onSaveAction={save} changedName={attribute?.name} />
    </>
  );
};
