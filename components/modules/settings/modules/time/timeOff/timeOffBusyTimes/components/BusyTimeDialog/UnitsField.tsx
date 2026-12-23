"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import type { TimeOffBusyTimeNamed } from "@/api/modules/timeOff/timeOffBusyTimes/dto";
import { useListState } from "@/components/modules/publicHolidays/WhoGetsWhat/PlacePicker";
import { useDepartmentTree } from "@/components/modules/settings/modules/departments/hooks/useDepartmentTree/useDepartmentTree";
import { flatten } from "@/components/modules/settings/modules/departments/tree/departmentTree";
import { useTeams } from "@/components/modules/settings/modules/teams/hooks/useTeams/useTeams";
import { Combobox } from "@/components/ui/Combobox";

type Props = {
  value: string[];
  onChange: (ids: string[]) => void;
  /** The ones it had when it was opened: named even when archived since, or while the list loads. */
  known: TimeOffBusyTimeNamed[];
  invalid?: boolean;
};

/** The teams or the departments a busy time is for. */
export const UnitsField: FC<Props & { kind: "team" | "department" }> = ({ kind, ...props }) =>
  kind === "team" ? <Teams {...props} /> : <Departments {...props} />;

const Teams: FC<Props> = (props) => {
  const teams = useTeams();
  return (
    <Field {...props} kind="team" query={teams} found={(teams.data ?? []).filter((team) => team.status === "ACTIVE")} />
  );
};

const Departments: FC<Props> = (props) => {
  const tree = useDepartmentTree();
  return <Field {...props} kind="department" query={tree} found={flatten(tree.data ?? [])} />;
};

const Field: FC<Props & {
  kind: "team" | "department";
  query: { isLoading: boolean; isError: boolean; refetch: () => unknown };
  found: TimeOffBusyTimeNamed[];
}> = ({ kind, query, found, known, value, onChange, invalid }) => {
  const t = useTranslations(`timeOff.busyTimes.form.units.${kind}`);
  const listState = useListState();
  const all = [...found, ...known.filter((one) => value.includes(one.id) && !found.some((other) => other.id === one.id))];
  return (
    <Combobox
      multiple
      chips
      aria-label={t("label")}
      placeholder={t("add")}
      invalid={invalid}
      value={value}
      onChange={onChange}
      options={all.map((one) => ({ value: one.id, label: one.name }))}
      listState={listState(query)}
    />
  );
};
