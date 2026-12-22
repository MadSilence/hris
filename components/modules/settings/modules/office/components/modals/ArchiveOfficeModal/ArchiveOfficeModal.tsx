"use client";

import { useTranslations } from "next-intl";
import React from "react";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { Office } from "@/models/office";
import { ArchiveConsequencesNotice, useArchiveImpact } from "@/components/modules/archive";

type Props = {
  isOpen: boolean;
  isLoading?: boolean;
  /** A refusal of the archive, shown inside the dialog, which stays open. */
  errorMessage?: string | null;
  office: Office;
  onConfirmAction: () => void;
  onRequestCloseAction: () => void;
};

export const ArchiveOfficeModal: React.FC<Props> = ({
  isOpen,
  isLoading = false,
  errorMessage,
  office,
  onConfirmAction,
  onRequestCloseAction,
}) => {
  const t = useTranslations("structure.offices");
  const tPlaces = useTranslations("structure.places");
  const tCommon = useTranslations("common");
  const count = office?.assignedUsersCount ?? 0;
  const impact = useArchiveImpact("offices", office?.id ?? null, isOpen);

  return (
    <ConfirmActionModal
      isOpen={isOpen}
      title={tPlaces("archiveTitle", { name: office?.name ?? "" })}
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
