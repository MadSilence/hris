import type { SalaryRowDTO, SalaryScheduledDTO } from "@/models/salary";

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
