"use client";

import { FC } from "react";
import { useTranslations } from "next-intl";
import { RoleDeleteImpactDTO } from "@/api/modules/roles/dto/RoleDeleteImpactDTO";

export interface RoleImpactListProps {
  impact: RoleDeleteImpactDTO;
}

/**
 * Everybody the archive of a role reaches, by name: nobody is told afterwards. The window's own sentence counts them, and
 * its notice names the planned assignments it cancels.
 */
export const RoleImpactList: FC<RoleImpactListProps> = ({ impact }) => {
  const t = useTranslations("settings");
  const b = (c: React.ReactNode) => <strong>{c}</strong>;
  const holders = impact.holders ?? [];
  const unnamed = impact.peopleCount - holders.length;
  return (
    <ul className="space-y-1 text-body text-secondary">
      {holders.length > 0 && (
        <li>
          {unnamed > 0
            ? t("roles.delete.holderNames", { names: holders.join(", "), count: unnamed })
            : t("roles.delete.holderNamesAll", { names: holders.join(", ") })}
        </li>
      )}
      {impact.peopleLosingLastRole > 0 && (
        <li>{t.rich("roles.delete.lastRoleArchive", { count: impact.peopleLosingLastRole, b })}</li>
      )}
      <li>{t("roles.delete.nobodyTold")}</li>
    </ul>
  );
};
