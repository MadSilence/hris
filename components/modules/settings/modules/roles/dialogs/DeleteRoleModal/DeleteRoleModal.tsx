"use client";

import { FC } from "react";
import { useTranslations } from "next-intl";
import { RoleDeleteImpactDTO } from "@/api/modules/roles/dto/RoleDeleteImpactDTO";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";

export interface DeleteRoleModalProps {
  isOpen: boolean;
  isLoading?: boolean;
  errorMessage?: string;
  roleName: string;
  /** Who loses it. Missing once the read is over: it could not be counted, which must not look like nobody. */
  impact?: RoleDeleteImpactDTO | null;
  isImpactLoading?: boolean;
  onConfirmAction: () => void | Promise<void>;
  onRequestCloseAction: () => void;
}

export const DeleteRoleModal: FC<DeleteRoleModalProps> = ({
  isOpen,
  isLoading = false,
  errorMessage,
  roleName,
  impact,
  isImpactLoading = false,
  onConfirmAction,
  onRequestCloseAction,
}) => {
  const t = useTranslations("settings");
  return (
    <ConfirmActionModal
      isOpen={isOpen}
      title={t("roles.delete.title", { name: roleName })}
      description={
        isImpactLoading
          ? t("roles.delete.checking")
          : impact ? t("roles.delete.held", { count: impact.peopleCount }) : t("roles.delete.unread")
      }
      confirmLabel={t("roles.delete.confirm")}
      destructive
      isLoading={isLoading}
      // Once it is known, or known that it cannot be, the decision is the reader's.
      confirmDisabled={isImpactLoading}
      errorMessage={errorMessage}
      onConfirmAction={onConfirmAction}
      onCancelAction={onRequestCloseAction}
    >
      {impact && impact.assignmentRuleCount > 0 && (
        <p className="m-0 text-body text-secondary">{t("shared.assignmentRules.removed", { count: impact.assignmentRuleCount })}</p>
      )}
      {impact && impact.providerGroupCount > 0 && (
        <p className="m-0 text-body text-secondary">{t("roles.delete.providerGroups", { count: impact.providerGroupCount })}</p>
      )}
    </ConfirmActionModal>
  );
};
