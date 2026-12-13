"use client";

import { useTranslations } from "next-intl";
import React from "react";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { Office } from "@/models/office";
import type { AssignedUsersStrategy } from "@/components/modules/settings/modules/office/actions/archiveOfficeAction";
import { AssignmentRulesNotice } from "@/components/modules/settings/shared/AssignmentRulesNotice";
import { useDetachedPeopleImpact } from "@/components/modules/settings/shared/DetachedPeopleNotice";

type Props = {
  isOpen: boolean;
  isLoading?: boolean;
  /** A refusal of the archive, shown inside the dialog, which stays open. */
  errorMessage?: string | null;
  office: Office;
  onConfirmAction: (strategy: AssignedUsersStrategy) => void;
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
  // Archiving pauses the flows acting on the office, as deleting does; the delete's impact names them.
  const impact = useDetachedPeopleImpact("offices", office?.id ?? null, isOpen);

  return (
    <ConfirmActionModal
      isOpen={isOpen}
      title={tPlaces("archiveTitle", { name: office?.name ?? "" })}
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
      <AssignmentRulesNotice automations={impact.data?.automations} className="m-0 text-body text-tertiary" />
    </ConfirmActionModal>
  );
};
