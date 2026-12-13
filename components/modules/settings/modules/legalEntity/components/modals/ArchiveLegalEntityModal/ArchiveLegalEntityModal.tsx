"use client";

import { useTranslations } from "next-intl";
import React from "react";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { LegalEntity } from "@/models/legalEntity";
import type { AssignedUsersStrategy } from "@/components/modules/settings/modules/legalEntity/actions/archiveLegalEntityAction";

type Props = {
  isOpen: boolean;
  isLoading?: boolean;
  /** A refusal of the archive, shown inside the dialog, which stays open. */
  errorMessage?: string | null;
  entity: LegalEntity;
  onConfirmAction: (strategy: AssignedUsersStrategy) => void;
  onRequestCloseAction: () => void;
};

export const ArchiveLegalEntityModal: React.FC<Props> = ({
  isOpen,
  isLoading = false,
  errorMessage,
  entity,
  onConfirmAction,
  onRequestCloseAction,
}) => {
  const t = useTranslations("structure.legalEntities");
  const tPlaces = useTranslations("structure.places");
  const tCommon = useTranslations("common");
  const count = entity?.assignedUsersCount ?? 0;

  return (
    <ConfirmActionModal
      isOpen={isOpen}
      title={tPlaces("archiveTitle", { name: entity?.name ?? "" })}
      description={t("archive.description")}
      confirmLabel={tCommon("actions.archive")}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onConfirmAction={() => onConfirmAction("KEEP")}
      onCancelAction={onRequestCloseAction}
    >
      {count > 0 && (
        <p className="text-body text-tertiary">
          {t("archive.assignedNote", { count })}
        </p>
      )}
    </ConfirmActionModal>
  );
};
