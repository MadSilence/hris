import type { AttendanceReportRow } from "@/models/attendance";
import type { GridGroup } from "@/components/modules/attendance/grid";
import type { AttendanceGroup } from "./useAttendanceView";

const byName = new Intl.Collator(undefined, { sensitivity: "base", numeric: true });

const nameOf = (row: AttendanceReportRow): string =>
  [row.person.preferredName || row.person.firstName, row.person.lastName].filter(Boolean).join(" ") || row.person.email || "";

const unitsOf = (row: AttendanceReportRow, group: Exclude<AttendanceGroup, "none">) =>
  group === "team" ? (row.teams ?? []) : row.department ? [row.department] : [];

/**
 * The rows as the grid shows them: one block when ungrouped, in the order they came; by team or department otherwise —
 * the groups A–Z, the people in each A–Z, and those in none last. Someone in two teams is under each.
 */
export const groupRows = (rows: AttendanceReportRow[], group: AttendanceGroup): GridGroup[] => {
  if (group === "none") return [{ key: "all", name: null, rows }];
  const byUnit = new Map<string, GridGroup>();
  const without: AttendanceReportRow[] = [];
  for (const row of rows) {
    const units = unitsOf(row, group);
    if (!units.length) without.push(row);
    for (const unit of units) {
      const entry = byUnit.get(unit.id) ?? { key: unit.id, name: unit.name, rows: [] };
      entry.rows.push(row);
      byUnit.set(unit.id, entry);
    }
  }
  const sortPeople = (list: AttendanceReportRow[]) => [...list].sort((a, b) => byName.compare(nameOf(a), nameOf(b)));
  const groups = [...byUnit.values()]
    .sort((a, b) => byName.compare(a.name ?? "", b.name ?? ""))
    .map((g) => ({ ...g, rows: sortPeople(g.rows) }));
  return without.length ? [...groups, { key: "none", name: null, rows: sortPeople(without) }] : groups;
};
