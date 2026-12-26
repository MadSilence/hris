"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Cancel01Icon, UserGroupIcon, UserMultiple02Icon } from "@hugeicons/core-free-icons";
import { unassignUserAction } from "@/components/audience/assignment/actions/assignmentActions";
import { AssignmentHistoryList, HistoryToggle } from "@/components/audience/assignment/history/AssignmentHistory";
import { useAssignedUsers } from "@/components/audience/assignment/hooks/useAssignedUsers";
import { useInvalidateAssignments } from "@/components/audience/assignment/hooks/useInvalidateAssignments";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { ActionStatus } from "@/components/models/ActionStatus";
import { unitPeopleHref } from "@/components/modules/organization/orgChart/utils/chartView";
import { useInvalidateTeamsQuery } from "@/components/modules/settings/modules/teams/hooks/useInvalidateTeamsQuery/useInvalidateTeamsQuery";
import { isUnread, MorePeople, PeopleUnread } from "@/components/modules/settings/shared/AssignedPeople";
import {
  SettingsCell,
  SettingsRow,
  SettingsTable,
  SettingsTableSection,
} from "@/components/modules/settings/shared/SettingsSheet";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { showActionError } from "@/lib/errors/errorToast";
import type { AssignedUser } from "@/models/assignedUser";
import { displayName } from "@/models/user/personName";

const nameOf = (person: AssignedUser) => displayName(person) || person.email;

/** Who is in the team, with the job and the department each brings. */
export const TeamMembers: React.FC<{ teamId: string; canEdit: boolean }> = ({ teamId, canEdit }) => {
  const t = useTranslations("structure.teams");
  const tPlaces = useTranslations("structure.places");
  const tPanel = useTranslations("settings.shared.assignedPanel");
  const tCommon = useTranslations("common");
  const refreshAssigned = useInvalidateAssignments();
  const refresh = useInvalidateTeamsQuery();
  const people = useAssignedUsers("/teams", teamId, "");
  const [history, setHistory] = React.useState(false);
  const [removing, setRemoving] = React.useState<AssignedUser | null>(null);
  const [sending, setSending] = React.useState(false);

  const remove = async () => {
    if (!removing) return;
    setSending(true);
    try {
      const result = await unassignUserAction("/teams", teamId, removing.id);
      if (result.status === ActionStatus.ERROR) showActionError(result);
      else {
        await Promise.all([refresh(), refreshAssigned("/teams")]);
      }
    } finally {
      setSending(false);
      setRemoving(null);
    }
  };

  const nobody = !people.isLoading && people.items.length === 0;
  return (
    <SettingsTableSection
      icon={UserMultiple02Icon}
      title={t("list.members")}
      action={
        <div className="flex items-center gap-2">
          <HistoryToggle showing={history} onChange={setHistory} />
          <Button asChild variant="secondary" size="sm">
            <Link href={unitPeopleHref("sys:team", teamId)}>
              <Icon icon={UserGroupIcon} size="sm" className="text-accent-text" />
              {t("openInPeople")}
            </Link>
          </Button>
        </div>
      }
    >
      {history ? (
        <div className="border-t border-divider px-[34px] py-6">
          <AssignmentHistoryList assignableType="TEAM" assignableId={teamId} />
        </div>
      ) : isUnread(people) ? (
        <div className="border-t border-divider py-8"><PeopleUnread people={people} /></div>
      ) : nobody ? (
        <p className="border-t border-divider px-[34px] py-6 text-body text-tertiary">
          {people.limited && people.total > 0 ? tPanel("emptyHiddenDescription") : t("people.empty")}
        </p>
      ) : (
        <SettingsTable
          label={t("list.members")}
          columns={[
            { label: tCommon("fields.name"), width: "minmax(0,1.1fr)" },
            { label: tPlaces("jobTitle"), width: "minmax(0,1fr)" },
            { label: t("department"), width: "minmax(0,0.8fr)" },
          ]}
          loading={people.isLoading}
        >
          {people.items.map((person) => (
            <SettingsRow
              key={person.id}
              end={
                canEdit && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={tPanel("unassignNamed", { name: nameOf(person) })}
                    onClick={() => setRemoving(person)}
                  >
                    <Icon icon={Cancel01Icon} size="sm" />
                  </Button>
                )
              }
            >
              <SettingsCell>
                <UserChip
                  id={person.id}
                  name={nameOf(person)}
                  avatarUrl={person.avatarUrl}
                />
              </SettingsCell>
              <SettingsCell>{person.jobName}</SettingsCell>
              <SettingsCell quiet>{person.departmentName}</SettingsCell>
            </SettingsRow>
          ))}
        </SettingsTable>
      )}
      {!history && <MorePeople people={people} />}
      <ConfirmActionModal
        isOpen={removing !== null}
        title={t("people.removeTitle")}
        description={removing ? t("people.removeBody", { name: nameOf(removing) }) : t("people.removeBodyAnonymous")}
        confirmLabel={tCommon("actions.remove")}
        destructive
        isLoading={sending}
        onConfirmAction={remove}
        onCancelAction={() => setRemoving(null)}
      />
    </SettingsTableSection>
  );
};
