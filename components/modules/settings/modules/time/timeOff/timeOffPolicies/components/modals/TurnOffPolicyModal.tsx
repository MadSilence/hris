"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import type { TimeOffPolicy } from "@/models/timeOff";
import { PolicyInTitle } from "../PolicyInTitle";

/** Asks before a policy is turned off. Mounted while open. */
export const TurnOffPolicyModal: FC<{
  policy: TimeOffPolicy;
  people: number;
  isLoading: boolean;
  errorMessage: string | null;
  onConfirmAction: () => void;
  onCancelAction: () => void;
}> = ({ policy, people, ...dialog }) => {
  const t = useTranslations("timeOff.policyPage.turnOff");
  return (
    <ConfirmActionModal
      isOpen
      title={t.rich("title", { name: policy.name, policy: (chunks) => <PolicyInTitle color={policy.color}>{chunks}</PolicyInTitle> })}
      description={t("text", { count: people, name: policy.name })}
      confirmLabel={t("confirm")}
      {...dialog}
    />
  );
};
