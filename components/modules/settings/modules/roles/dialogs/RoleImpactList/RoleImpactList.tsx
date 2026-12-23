"use client";

import { FC } from "react";
import { useTranslations } from "next-intl";
import { RoleDeleteImpactDTO } from "@/api/modules/roles/dto/RoleDeleteImpactDTO";

export interface RoleImpactListProps {
  impact: RoleDeleteImpactDTO;
  /** A deleted role is gone from its people; an archived one stays theirs and gives nothing. */
  mode: "delete" | "archive";
}

/**
 * Everybody a delete or an archive reaches, by name: nobody is told afterwards. The flows an archive pauses are named
 * by the archive's own notice, beside the planned assignments it cancels; the archive's own sentence counts the people.
 */
export const RoleImpactList: FC<RoleImpactListProps> = ({ impact, mode }) => {
  const t = useTranslations("settings");
  const b = (c: React.ReactNode) => <strong>{c}</strong>;
  const holders = impact.holders ?? [];
  const automations = impact.automations ?? [];
  const unnamed = impact.peopleCount - holders.length;
  return (
    <ul className="space-y-1 text-body text-secondary">
      {mode === "delete" && <li>{t.rich("roles.delete.holders", { count: impact.peopleCount, b })}</li>}
      {holders.length > 0 && (
        <li>
          {unnamed > 0
            ? t("roles.delete.holderNames", { names: holders.join(", "), count: unnamed })
            : t("roles.delete.holderNamesAll", { names: holders.join(", ") })}
        </li>
      )}
      {(mode === "delete" || impact.peopleLosingLastRole > 0) && (
        <li>{t.rich(mode === "archive" ? "roles.delete.lastRoleArchive" : "roles.delete.lastRole", { count: impact.peopleLosingLastRole, b })}</li>
      )}
      {mode === "delete" && impact.assignmentRuleCount > 0 && (
        <li>{t("shared.assignmentRules.removed", { count: impact.assignmentRuleCount })}</li>
      )}
      {mode === "delete" && automations.length > 0 && (
        <li>{t("shared.assignmentRules.flowsPaused", { count: automations.length, names: automations.join(", ") })}</li>
      )}
      <li>{t("roles.delete.nobodyTold")}</li>
    </ul>
  );
};
