import type { SalaryHistoryPointDTO, SalaryRowDTO, SalaryScheduledDTO } from "@/models/salary";

/**
 * The salary in force the day before a date: the latest change scheduled before it, else the current one. A change
 * ahead is compared with it, and cancelling one leaves it in force.
 */
export const salaryBefore = (
  overview: { current: SalaryRowDTO | null; scheduled: SalaryScheduledDTO[] | null | undefined },
  date: string,
  exceptId?: string,
): SalaryRowDTO | null => {
  const earlier = (overview.scheduled ?? []).filter((c) => c.id !== exceptId && c.effectiveFrom < date);
  return earlier[earlier.length - 1] ?? overview.current;
};

/**
 * The salary in force on a date, past or ahead; before the first one, today's. An extra is paid in its currency — the
 * server takes the same one from the extra's start.
 */
export const salaryOn = (
  { current, history }: { current: SalaryRowDTO | null; history: SalaryHistoryPointDTO[] },
  date: string,
): Pick<SalaryRowDTO, "amount" | "currency" | "basis"> | null => {
  const begun = history.filter((p) => p.effectiveFrom <= date);
  return begun[begun.length - 1] ?? current;
};
