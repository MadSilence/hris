/**
 * The widths of the known system columns (the designers' round 2, PE2 — the Documents rule): Email ~240, Status ~140,
 * a date ~110. Name and every other column have none, so Name takes the free width and cuts with … only when it really
 * does not fit. Set on the header, which is what a fixed table takes its widths from.
 */
const SYSTEM_COLUMN_WIDTHS: Record<string, string> = {
  email: "w-60",
  status: "w-35",
  created_at: "w-[110px]",
  updated_at: "w-[110px]",
  hire_date: "w-[110px]",
  probation_end: "w-[110px]",
  termination_date: "w-[110px]",
  date_of_birth: "w-[110px]",
  two_step: "w-35",
};

/** The same widths in px, for the table's least width (`DataTable`: Name never under 240, QA23). */
const SYSTEM_COLUMN_PX: Record<string, number> = {
  email: 240,
  status: 140,
  created_at: 110,
  updated_at: 110,
  hire_date: 110,
  probation_end: 110,
  termination_date: 110,
  date_of_birth: 110,
  two_step: 140,
};

export function columnWidthClass(id: string): string | undefined {
  const key = id.startsWith("sys:") ? id.slice(4) : null;
  return key ? SYSTEM_COLUMN_WIDTHS[key] : undefined;
}

/** The column's set width in px, or `undefined` for a column that shares the free width (Name, every attribute). */
export function columnWidthPx(id: string): number | undefined {
  const key = id.startsWith("sys:") ? id.slice(4) : null;
  return key ? SYSTEM_COLUMN_PX[key] : undefined;
}
