"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useAttributeDeleteImpact, useGroupDeleteImpact } from "@/components/modules/settings/modules/attributes/hooks/useDeleteImpact";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { messageForError } from "@/lib/errors/errorMessages";

type DeleteDialogProps = { name: string; onDelete: () => void; onClose: () => void };

const useDescription = (impact: { isError: boolean; error: unknown; isPending: boolean }, known: () => string) => {
  const t = useTranslations("settings.profileFields.delete");
  if (impact.isError) return t("unknown", { error: messageForError(impact.error) });
  return impact.isPending ? t("checking") : known();
};

/** Before a saved field leaves the page. Its answers go with the page's Save, which is why the window says so. */
export const DeleteFieldDialog: React.FC<DeleteDialogProps & { attributeId: string }> = ({ attributeId, name, onDelete, onClose }) => {
  const t = useTranslations("settings.profileFields.delete");
  const tCommon = useTranslations("common");
  const impact = useAttributeDeleteImpact(attributeId);
  const description = useDescription(impact, () => t("field", { count: impact.data?.peopleCount ?? 0 }));
  return (
    <ConfirmActionModal
      isOpen
      destructive
      title={t("title", { name })}
      description={description}
      confirmLabel={tCommon("actions.delete")}
      confirmDisabled={impact.isPending}
      onConfirmAction={onDelete}
      onCancelAction={onClose}
    />
  );
};

/** `fields`: how many go with the section; the ones that came from another section go back there. */
export const DeleteSectionDialog: React.FC<DeleteDialogProps & { sectionId: string; fields: number }> = ({
  sectionId,
  fields,
  name,
  onDelete,
  onClose,
}) => {
  const t = useTranslations("settings.profileFields.delete");
  const tCommon = useTranslations("common");
  const impact = useGroupDeleteImpact(sectionId);
  const description = useDescription(impact, () => t("section", { fields, people: impact.data?.peopleCount ?? 0 }));
  return (
    <ConfirmActionModal
      isOpen
      destructive
      title={t("title", { name })}
      description={description}
      confirmLabel={tCommon("actions.delete")}
      confirmDisabled={impact.isPending}
      onConfirmAction={onDelete}
      onCancelAction={onClose}
    />
  );
};
