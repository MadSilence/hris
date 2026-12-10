import type { ReportCell, ReportResult } from "@/api/modules/reports/dto";

const isBlank = (cell: ReportCell | undefined) =>
  !cell?.label && (cell?.value === null || cell?.value === undefined || cell.value === "");

/**
 * Names the group of people whose field is empty. The server sends it with no value and no label, and an unnamed
 * slice in a legend reads as a fault.
 */
export function labelBlankGroups(result: ReportResult, blank: string): ReportResult {
  const fill = (cells: ReportCell[] | undefined) =>
    cells?.some(isBlank) ? cells.map((c) => (isBlank(c) ? { ...c, label: blank } : c)) : cells;
  if (!result.rows.some((r) => r.dimensions?.some(isBlank))) return result;
  return { ...result, rows: result.rows.map((r) => (r.dimensions ? { ...r, dimensions: fill(r.dimensions) } : r)) };
}
