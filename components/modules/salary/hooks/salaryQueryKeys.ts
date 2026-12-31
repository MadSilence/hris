/**
 * Every Salary key starts with `SALARY`; a person's keys with the person, so one invalidation after a change reads
 * their tab, All changes and the pay periods again — and the Salary page, whose rows carry the same salaries.
 */
export const salaryQueryKeys = {
  root: ["SALARY"] as const,
  person: (userId: string) => ["SALARY", "PERSON", userId] as const,
  overview: (userId: string) => ["SALARY", "PERSON", userId, "OVERVIEW"] as const,
  changes: (userId: string, year: number | null) => ["SALARY", "PERSON", userId, "CHANGES", year] as const,
  payPeriods: (userId: string, year: number | null) => ["SALARY", "PERSON", userId, "PAY_PERIODS", year] as const,
  overtime: (userId: string) => ["SALARY", "PERSON", userId, "OVERTIME"] as const,
  companyOvertime: ["SALARY", "COMPANY_OVERTIME"] as const,
  page: ["SALARY", "PAGE"] as const,
};
