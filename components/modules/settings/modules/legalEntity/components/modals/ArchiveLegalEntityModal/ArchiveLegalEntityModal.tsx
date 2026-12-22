"use client";

import { useTranslations } from "next-intl";
import React from "react";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { ArchiveConsequencesNotice, useArchiveImpact } from "@/components/modules/archive";
import { LegalEntity } from "@/models/legalEntity";

type Props = {
  isOpen: boolean;
  isLoading?: boolean;
  /** A refusal of the archive, shown inside the dialog, which stays open. */
  errorMessage?: string | null;
  entity: LegalEntity;
  onConfirmAction: () => void;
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
  const impact = useArchiveImpact("legal-entities", entity?.id ?? null, isOpen);

  return (
    <ConfirmActionModal
      isOpen={isOpen}
      title={tPlaces("archiveTitle", { name: entity?.name ?? "" })}
      description={t("archive.description")}
      confirmLabel={tCommon("actions.archive")}
      isLoading={isLoading}
      confirmDisabled={impact.isLoading}
      errorMessage={errorMessage}
      onConfirmAction={onConfirmAction}
      onCancelAction={onRequestCloseAction}
    >
      {count > 0 && (
        <p className="text-body text-tertiary">
          {t("archive.assignedNote", { count })}
        </p>
      )}
      <ArchiveConsequencesNotice
        automations={impact.data?.automations}
        planned={impact.data?.planned}
        isLoading={impact.isLoading}
        isError={impact.isError}
      />
    </ConfirmActionModal>
  );
};
