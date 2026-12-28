import { momentDay } from "@/lib/date";
import { AttributeType } from "@/models/attribute";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import type { ProcessSummary, ProcessType } from "@/models/lifecycle";

/** The Filter's two conditions; they exist only on this page, so their ids are its own. */
export const TEAM_FIELD = "lifecycle:team";
export const START_FIELD = "lifecycle:start";

/** Team and Start date as the audience builder reads fields: the teams are those on the cards, by name. */
export const filterFields = (rows: ProcessSummary[], labels: { team: string; startDate: string }): FieldDTO[] => {
  const teams = [...new Set(rows.map((p) => p.targetTeam).filter((name): name is string => Boolean(name)))].sort();
  const base = { isSystem: false, level: "READ" as const, viewScopes: ["COMPANY"] };
  return [
    { ...base, id: TEAM_FIELD, key: TEAM_FIELD, label: labels.team, type: AttributeType.SELECT, options: teams.map((name) => ({ id: name, value: name })) },
    { ...base, id: START_FIELD, key: START_FIELD, label: labels.startDate, type: AttributeType.DATE },
  ];
};

const matchesOne = (value: string | null | undefined, filter: FilterDTO, compare: "text" | "date"): boolean => {
  // Words match whatever their case.
  const v = value?.toLowerCase() ?? null;
  const asked = filter.value?.toLowerCase();
  const values = (filter.values ?? []).map((one) => one.toLowerCase());
  switch (filter.op) {
    case "is_empty":
      return v === null;
    case "is_not_empty":
      return v !== null;
    case "eq":
      return v !== null && v === asked;
    case "neq":
      return v === null ? Boolean(filter.includeEmpty) : v !== asked;
    case "in":
      return v !== null && values.includes(v);
    case "not_in":
      return v === null ? Boolean(filter.includeEmpty) : !values.includes(v);
    default:
      break;
  }
  if (compare !== "date" || v === null) return false;
  // ISO dates compare as strings.
  const day = v.slice(0, 10);
  switch (filter.op) {
    case "before":
      return Boolean(filter.value) && day < (filter.value as string);
    case "after":
      return Boolean(filter.value) && day > (filter.value as string);
    case "between":
      return (!filter.value || day >= filter.value) && (!filter.valueTo || day <= filter.valueTo);
    default:
      return false;
  }
};

export const matchesFilters = (process: ProcessSummary, filters: FilterDTO[]): boolean =>
  filters.every((filter) =>
    filter.field === TEAM_FIELD
      ? matchesOne(process.targetTeam, filter, "text")
      : filter.field === START_FIELD
        ? matchesOne(process.anchorDate, filter, "date")
        : true,
  );

/** The search reads the person, their job and team, and the template. */
export const matchesQuery = (process: ProcessSummary, query: string): boolean => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [process.target.name, process.targetJob, process.targetTeam, process.templateName]
    .some((text) => (text ?? "").toLowerCase().includes(q));
};

export type OngoingView = { query: string; mine: boolean; filters: FilterDTO[] };

export const visibleProcesses = (rows: ProcessSummary[], view: OngoingView): ProcessSummary[] =>
  rows.filter((p) => (!view.mine || p.mine) && matchesQuery(p, view.query) && matchesFilters(p, view.filters));

export const PROCESS_TYPES: ProcessType[] = ["ONBOARDING", "OFFBOARDING"];

export const byType = <T extends { type: ProcessType }>(rows: T[]): Record<ProcessType, T[]> => ({
  ONBOARDING: rows.filter((r) => r.type === "ONBOARDING"),
  OFFBOARDING: rows.filter((r) => r.type === "OFFBOARDING"),
});

/** Finished processes by the month they closed, the latest first. */
export const groupByMonth = (rows: ProcessSummary[]): { month: string; rows: ProcessSummary[] }[] => {
  const sorted = [...rows].sort((a, b) => (b.closedAt ?? "").localeCompare(a.closedAt ?? ""));
  const groups: { month: string; rows: ProcessSummary[] }[] = [];
  for (const row of sorted) {
    const month = momentDay(row.closedAt ?? row.createdAt).slice(0, 7);
    const last = groups[groups.length - 1];
    if (last && last.month === month) last.rows.push(row);
    else groups.push({ month, rows: [row] });
  }
  return groups;
};

/** Done tasks: the server's count, or what is left when it sends none. */
export const doneOf = (p: ProcessSummary): number => p.doneTaskCount ?? p.taskCount - p.openTaskCount;
