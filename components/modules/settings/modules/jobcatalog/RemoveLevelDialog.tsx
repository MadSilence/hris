"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";

/** Before a level people are on is taken away; nothing is saved until the page or the window it was pressed in is. */
export const RemoveLevelDialog: React.FC<{
  level: { name: string; people: number };
  onRemove: () => void;
  onClose: () => void;
}> = ({ level, onRemove, onClose }) => {
  const t = useTranslations("structure.jobCatalog.removeLevel");
  return (
    <ConfirmActionModal
      isOpen
      title={t("title", { name: level.name })}
      description={t("text", { count: level.people })}
      confirmLabel={t("confirm")}
      onConfirmAction={onRemove}
      onCancelAction={onClose}
    />
  );
};
