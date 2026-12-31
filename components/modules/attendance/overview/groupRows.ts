import type { AttendanceReportRow } from "@/models/attendance";
import type { GridGroup } from "@/components/modules/attendance/grid";

/**
 * The rows as the grid shows them: one block when ungrouped; otherwise the server's groups in the server's order, so a
 * group that goes on over a page is one block with its whole count.
 */
export const groupRows = (rows: AttendanceReportRow[]): GridGroup[] => {
  if (!rows.some((row) => row.group)) return [{ key: "all", name: null, rows }];
  const groups = new Map<string, GridGroup>();
  for (const row of rows) {
    const key = row.group?.id ?? "none";
    const entry = groups.get(key) ?? { key, name: row.group?.name ?? null, rows: [], count: row.group?.people };
    // A page read again after a change may carry a row the page before it had.
    if (!entry.rows.some((other) => other.person.id === row.person.id)) entry.rows.push(row);
    groups.set(key, entry);
  }
  return [...groups.values()];
};
