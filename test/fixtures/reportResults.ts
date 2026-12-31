import type { ReportColumn, ReportResult, ReportRow } from "@/api/modules/reports/dto";

const dim = (key: string, label: string, type?: string): ReportColumn => ({ key, label, kind: "DIMENSION", type });
const measure = (key: string, label: string, percent = false): ReportColumn => ({ key, label, kind: "MEASURE", percent, additive: !percent });

const row = (labels: string[], values: Record<string, number | null>, extra: Partial<ReportRow> = {}): ReportRow => ({
  key: labels,
  dimensions: labels.map((label) => ({ value: label, label })),
  values,
  ...extra,
});

/** Headcount today, against a year ago: no grouping. */
export const headcountToday = (): ReportResult => ({
  shape: "AGGREGATE",
  timeMode: "LIVE",
  asOf: "2026-12-10",
  compareTo: "2025-12-10",
  columns: [measure("headcount", "Headcount")],
  rows: [row([], { headcount: 128 }, { compare: { headcount: 106 } })],
});

/** People by department: names, one measure; the last group is under five and hidden. */
export const headcountByDepartment = (departments = 4): ReportResult => ({
  shape: "AGGREGATE",
  columns: [dim("department", "Department"), measure("headcount", "Headcount")],
  rows: Array.from({ length: departments }, (_, i) =>
    i === departments - 1
      ? row([`Team ${i + 1}`], { headcount: null }, { suppressed: ["headcount"], people: 3 })
      : row([`Team ${i + 1}`], { headcount: 40 - i * 3 }),
  ),
  totals: row([], { headcount: 120 }),
});

/** Headcount by month: a series. */
export const headcountByMonth = (): ReportResult => ({
  shape: "SERIES",
  from: "2025-12-01",
  to: "2026-12-01",
  columns: [dim("period", "Period", "DATE"), measure("headcount", "Headcount")],
  rows: ["2026-07-01", "2026-08-01", "2026-09-01", "2026-10-01"].map((d, i) => row([d], { headcount: 100 + i * 4 })),
});

/** Hires and leavers by month: the two-sided pair. */
export const hiresAndLeavers = (): ReportResult => ({
  shape: "FLOW",
  columns: [dim("hire_date", "Month", "BUCKET"), measure("hires", "Hires"), measure("leavers", "Leavers")],
  rows: ["2026-10", "2026-11"].map((m) => row([m], { hires: 4, leavers: 2 })),
});

/** Headcount by month and department: two dimensions over time. */
export const headcountByMonthAndDepartment = (departments: number): ReportResult => ({
  shape: "SERIES",
  columns: [dim("period", "Period", "DATE"), dim("department", "Department"), measure("headcount", "Headcount")],
  rows: ["2026-10-01", "2026-11-01"].flatMap((d) =>
    Array.from({ length: departments }, (_, i) => row([d, `Team ${i + 1}`], { headcount: 10 + i })),
  ),
});

/** A list of people. */
export const peopleTable = (): ReportResult => ({
  shape: "TABLE",
  columns: [
    { key: "sys:full_name", label: "Name", kind: "FIELD" },
    { key: "sys:department", label: "Department", kind: "FIELD" },
  ],
  rows: [
    { userId: "u1", fields: { "sys:full_name": { label: "Ada Lovelace" }, "sys:department": { label: "Engineering" } } },
  ],
});

/** A run that found nothing. */
export const emptyResult = (): ReportResult => ({
  shape: "AGGREGATE",
  columns: [dim("department", "Department"), measure("hours", "Hours")],
  rows: [],
});
