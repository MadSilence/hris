"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { assignableTypeOf } from "@/components/audience/assignment/assignableTypes";
import { AssignmentHistoryList, HistoryToggle } from "@/components/audience/assignment/history/AssignmentHistory";
import { useAssignedUsers } from "@/components/audience/assignment/hooks/useAssignedUsers";
import { ListEmptyState } from "@/components/feedback/ListEmptyState";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { SettingsList } from "@/components/modules/settings/shared/SettingsSheet";
import type { CompanyUnitKind } from "@/models/placement";
import { isUnread, MorePeople, PeopleUnread } from "./AssignedPeople";
import { useUnitPeople } from "./useUnitPeople";

/** The People tab of a unit's page: a search, the people, and who was here before. */
export const SearchedPeople: React.FC<{
  kind: Exclude<CompanyUnitKind, "teams">;
  id: string;
  /** Said when nobody is assigned at all. */
  nobody: string;
  canRemove?: boolean;
  /** Beside the search, after the history. */
  tools?: React.ReactNode;
}> = ({ kind, id, nobody, canRemove = false, tools }) => {
  const t = useTranslations("structure.places");
  const tPanel = useTranslations("settings.shared.assignedPanel");
  const [query, setQuery] = React.useState("");
  const typed = useDebouncedValue(query.trim(), 300);
  // A department's people are also those of the departments inside it.
  const people = useAssignedUsers(`/${kind}`, id, typed.length >= 2 ? typed : "", kind === "departments");
  const { columns, rows, question } = useUnitPeople(kind, id, people.items, canRemove);
  const [history, setHistory] = React.useState(false);
  const historyType = kind === "offices" ? undefined : assignableTypeOf(`/${kind}`);

  if (isUnread(people)) return <PeopleUnread people={people} />;
  const empty = !people.isLoading && people.items.length === 0;
  // The words in the field and those answered both: a cleared search has not been answered yet.
  const searched = Boolean(query.trim() || typed) || people.isPlaceholderData;
  if (empty && !searched && !history) {
    const hidden = people.limited && people.total > 0;
    return (
      <ListEmptyState
        scene="people"
        title={hidden ? tPanel("emptyHiddenTitle") : tPanel("emptyTitle")}
        description={hidden ? tPanel("emptyHiddenDescription") : nobody}
      />
    );
  }

  return (
    <>
      <SettingsList
        wide={false}
        find={t("findPerson")}
        query={query}
        onQuery={setQuery}
        tools={<>{historyType && <HistoryToggle showing={history} onChange={setHistory} />}{tools}</>}
        columns={columns}
        loading={people.isLoading}
        nothingFound={!history && empty}
        instead={history && historyType ? <AssignmentHistoryList assignableType={historyType} assignableId={id} /> : undefined}
        after={<MorePeople people={people} />}
      >
        {rows}
      </SettingsList>
      {question}
    </>
  );
};
