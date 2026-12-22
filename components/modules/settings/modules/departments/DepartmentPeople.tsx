"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { UserGroupIcon } from "@hugeicons/core-free-icons";
import { AssignmentHistoryList, HistoryToggle } from "@/components/audience/assignment/history/AssignmentHistory";
import { useAssignedUsers } from "@/components/audience/assignment/hooks/useAssignedUsers";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ForbiddenError } from "@/components/clients/exceptions";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ListEmptyState } from "@/components/feedback/ListEmptyState";
import { unitPeopleHref } from "@/components/modules/organization/orgChart/utils/chartView";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue";
import { SettingsCell, SettingsList, SettingsRow } from "@/components/modules/settings/shared/SettingsSheet";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { displayName } from "@/models/user/personName";

/** Who is in a department and in everything inside it, and which of those each person is in. */
export const DepartmentPeople: React.FC<{ id: string }> = ({ id }) => {
  const t = useTranslations("structure.departments");
  const tPlaces = useTranslations("structure.places");
  const tPanel = useTranslations("settings.shared.assignedPanel");
  const tCommon = useTranslations("common");
  const [query, setQuery] = React.useState("");
  const typed = useDebouncedValue(query.trim(), 300);
  const people = useAssignedUsers("/departments", id, typed.length >= 2 ? typed : "", true);
  const [history, setHistory] = React.useState(false);

  if (people.error) {
    return people.error instanceof ForbiddenError ? <AccessDenied compact /> : <ErrorState error={people.error} />;
  }
  if (!people.isLoading && people.items.length === 0 && !query.trim() && !history) {
    const hidden = people.limited && people.total > 0;
    return (
      <ListEmptyState
        scene="people"
        title={hidden ? tPanel("emptyHiddenTitle") : tPanel("emptyTitle")}
        description={hidden ? tPanel("emptyHiddenDescription") : t("people.empty")}
      />
    );
  }

  return (
    <SettingsList
      wide={false}
      find={tPlaces("findPerson")}
      query={query}
      onQuery={setQuery}
      tools={
        <>
          <HistoryToggle showing={history} onChange={setHistory} />
          <Button asChild variant="secondary" size="sm">
            <Link href={unitPeopleHref("sys:department", id)}>
              <Icon icon={UserGroupIcon} size="sm" className="text-accent-text" />
              {t("openInPeople")}
            </Link>
          </Button>
        </>
      }
      columns={[
        { label: tCommon("fields.name"), width: "minmax(0,1.3fr)" },
        { label: tPlaces("jobTitle"), width: "minmax(0,1fr)" },
        { label: t("list.department"), width: "minmax(0,1fr)" },
      ]}
      loading={people.isLoading}
      nothingFound={!history && !people.isLoading && people.items.length === 0}
      instead={history ? <AssignmentHistoryList assignableType="DEPARTMENT" assignableId={id} /> : undefined}
      after={
        people.hasNextPage || people.limited ? (
          <div className="flex flex-col items-center gap-2 border-t border-divider py-3">
            {people.limited && <p className="text-hint text-tertiary">{tPanel("limited")}</p>}
            {people.hasNextPage && (
              <Button type="button" variant="secondary" size="sm" loading={people.isFetchingNextPage} onClick={() => void people.fetchNextPage()}>
                {tPanel("loadMore")}
              </Button>
            )}
          </div>
        ) : null
      }
    >
      {people.items.map((person) => (
        <SettingsRow key={person.id}>
          <SettingsCell>
            <UserChip
              id={person.id}
              name={displayName(person) || person.email}
              avatarUrl={person.avatarUrl}
              firstName={person.firstName}
              lastName={person.lastName}
              email={person.email}
            />
          </SettingsCell>
          <SettingsCell>{person.jobName}</SettingsCell>
          <SettingsCell quiet>{person.departmentName}</SettingsCell>
        </SettingsRow>
      ))}
    </SettingsList>
  );
};
