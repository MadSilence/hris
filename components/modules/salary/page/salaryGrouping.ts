import type { PeopleGrouping } from "@/components/ui/Grouping";
import type { SalaryPersonDTO } from "@/models/salary";

/** The Salary page's Group menu (SL07): None · Currency · Department · Team · Office. Off by default (PM3). */
export type SalaryGrouping = "CURRENCY" | PeopleGrouping;

export const SALARY_GROUPINGS: SalaryGrouping[] = ["CURRENCY", "DEPARTMENT", "TEAM", "OFFICE"];

export const parseSalaryGrouping = (value: string | null): SalaryGrouping | null =>
  value && (SALARY_GROUPINGS as string[]).includes(value) ? (value as SalaryGrouping) : null;

/**
 * The dimensions the rows can be grouped by: Currency always; a people dimension only when some row carries it — the
 * server fills department / team / office only for a reader who may see that column (SALARY_DESIGN.md § 7.3), so a
 * column nobody has, or nobody may see, is not offered.
 */
export const availableSalaryGroupings = (rows: { person: SalaryPersonDTO }[]): SalaryGrouping[] => {
  const has = (key: "department" | "teams" | "office") => rows.some((r) => r.person[key] != null);
  return SALARY_GROUPINGS.filter(
    (g) => g === "CURRENCY" || (g === "DEPARTMENT" && has("department")) || (g === "TEAM" && has("teams")) || (g === "OFFICE" && has("office")),
  );
};

export type SalaryGroup<R> = { key: string; id: string | null; name: string | null; rows: R[] };

/**
 * Rows in bands (SL06, SL08): one band per value, A–Z, the "no value" band last; a person in two teams stands in both.
 * Currency bands go most people first, as the pills. People stay A–Z by first name inside a band — the server's order.
 */
export const groupSalaryRows = <R extends { person: SalaryPersonDTO; currency: string }>(
  rows: R[],
  grouping: SalaryGrouping,
): SalaryGroup<R>[] => {
  const groups = new Map<string, SalaryGroup<R>>();
  const add = (id: string | null, name: string | null, row: R) => {
    const key = id ?? "__none__";
    const group = groups.get(key) ?? { key, id, name, rows: [] };
    group.rows.push(row);
    groups.set(key, group);
  };
  for (const row of rows) {
    const p = row.person;
    if (grouping === "CURRENCY") add(row.currency, row.currency, row);
    else if (grouping === "DEPARTMENT") add(p.department?.id ?? null, p.department?.name ?? null, row);
    else if (grouping === "OFFICE") add(p.office?.id ?? null, p.office?.name ?? null, row);
    else if (p.teams && p.teams.length > 0) p.teams.forEach((team) => add(team.id, team.name, row));
    else add(null, null, row);
  }
  const list = Array.from(groups.values());
  if (grouping === "CURRENCY") {
    return list.sort((a, b) => b.rows.length - a.rows.length || (a.name ?? "").localeCompare(b.name ?? ""));
  }
  return list.sort((a, b) => (a.id === null ? 1 : b.id === null ? -1 : (a.name ?? "").localeCompare(b.name ?? "")));
};
