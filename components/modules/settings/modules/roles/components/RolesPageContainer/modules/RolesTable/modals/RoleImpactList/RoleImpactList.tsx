"use client";

import { FC } from "react";
import { useTranslations } from "next-intl";
import { RoleDeleteImpactDTO } from "@/api/modules/roles/dto/RoleDeleteImpactDTO";

export interface RoleImpactListProps {
  impact: RoleDeleteImpactDTO;
  /** Deleting points a leave policy at Admin; archiving leaves it asking nobody until the role returns. */
  mode: "delete" | "archive";
}

/**
 * Everybody a delete or an archive reaches, by name: nobody is told afterwards. The flows an archive pauses are named
 * by the archive's own notice, beside the planned assignments it cancels.
 */
export const RoleImpactList: FC<RoleImpactListProps> = ({ impact, mode }) => {
  const t = useTranslations("settings");
  const b = (c: React.ReactNode) => <strong>{c}</strong>;
  const holders = impact.holders ?? [];
  const leavePolicies = impact.leavePolicies ?? [];
  const automations = impact.automations ?? [];
  const unnamed = impact.peopleCount - holders.length;
  return (
    <ul className="space-y-1 text-body text-secondary">
      <li>{t.rich("roles.delete.holders", { count: impact.peopleCount, b })}</li>
      {holders.length > 0 && (
        <li>
          {unnamed > 0
            ? t("roles.delete.holderNames", { names: holders.join(", "), count: unnamed })
            : t("roles.delete.holderNamesAll", { names: holders.join(", ") })}
        </li>
      )}
      <li>{t.rich("roles.delete.lastRole", { count: impact.peopleLosingLastRole, b })}</li>
      {mode === "delete" && impact.assignmentRuleCount > 0 && (
        <li>{t("shared.assignmentRules.removed", { count: impact.assignmentRuleCount })}</li>
      )}
      {mode === "delete" && automations.length > 0 && (
        <li>{t("shared.assignmentRules.flowsPaused", { count: automations.length, names: automations.join(", ") })}</li>
      )}
      {leavePolicies.length > 0 && (
        <li>
          {t("roles.delete.leavePolicies", { count: leavePolicies.length, names: leavePolicies.join(", ") })}
        </li>
      )}
      <li>{t("roles.delete.nobodyTold")}</li>
    </ul>
  );
};
