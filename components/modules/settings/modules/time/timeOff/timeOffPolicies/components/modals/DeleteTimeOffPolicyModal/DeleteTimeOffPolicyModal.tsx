"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { AssignmentRulesNotice, useAssignmentRulesImpact } from "@/components/modules/settings/shared/AssignmentRulesNotice";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import type { TimeOffPolicy } from "@/models/timeOff";
import { PolicyInTitle } from "../../PolicyInTitle";

/** Asks before a draft is gone for good. Mounted while open. */
export const DeleteTimeOffPolicyModal: FC<{
  policy: TimeOffPolicy;
  isLoading?: boolean;
  /** Why the deletion was refused. */
  errorMessage?: string | null;
  onConfirmAction: () => void;
  onCancelAction: () => void;
}> = ({ policy, isLoading = false, errorMessage, onConfirmAction, onCancelAction }) => {
  const t = useTranslations("timeOff.policyPage.delete");
  const impact = useAssignmentRulesImpact("time-off/policies", policy.id, true);
  return (
    <ConfirmActionModal
      isOpen
      destructive
      title={t.rich("title", { name: policy.name, policy: (chunks) => <PolicyInTitle color={policy.color}>{chunks}</PolicyInTitle> })}
      description={t("text")}
      confirmLabel={t("confirm")}
      confirmDisabled={impact.isLoading}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onConfirmAction={onConfirmAction}
      onCancelAction={onCancelAction}
    >
      <AssignmentRulesNotice
        count={impact.data?.assignmentRuleCount}
        automations={impact.data?.automations}
        isLoading={impact.isLoading}
        isError={impact.isError}
        className="text-body text-secondary"
      />
    </ConfirmActionModal>
  );
};
