"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { UserGroupIcon, UserMultiple02Icon } from "@hugeicons/core-free-icons";
import { useAssignedUsers } from "@/components/audience/assignment/hooks/useAssignedUsers";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { unitPeopleHref } from "@/components/modules/organization/orgChart/utils/chartView";
import { isUnread, MorePeople, PeopleUnread, useUnitPeople } from "@/components/modules/settings/shared/AssignedPeople";
import { SettingsTable, SettingsTableSection } from "@/components/modules/settings/shared/SettingsSheet";

/** Who is in the team, with the job and the department each brings. */
export const TeamMembers: React.FC<{ teamId: string; leadId?: string | null; canEdit: boolean }> = ({ teamId, leadId, canEdit }) => {
  const t = useTranslations("structure.teams");
  const tPanel = useTranslations("settings.shared.assignedPanel");
  const people = useAssignedUsers("/teams", teamId, "");
  const { columns, rows, question } = useUnitPeople("teams", teamId, people.items, canEdit, leadId);

  const nobody = !people.isLoading && people.items.length === 0;
  return (
    <SettingsTableSection
      icon={UserMultiple02Icon}
      title={t("list.members")}
      action={
        <Button asChild variant="secondary" size="sm">
          <Link href={unitPeopleHref("sys:team", teamId)}>
            <Icon icon={UserGroupIcon} size="sm" className="text-accent-text" />
            {t("openInPeople")}
          </Link>
        </Button>
      }
    >
      {isUnread(people) ? (
        <div className="border-t border-divider py-8"><PeopleUnread people={people} /></div>
      ) : nobody ? (
        <p className="border-t border-divider px-[34px] py-6 text-body text-tertiary">
          {people.limited && people.total > 0 ? tPanel("emptyHiddenDescription") : t("people.empty")}
        </p>
      ) : (
        <SettingsTable label={t("list.members")} columns={columns} loading={people.isLoading}>{rows}</SettingsTable>
      )}
      <MorePeople people={people} />
      {question}
    </SettingsTableSection>
  );
};
