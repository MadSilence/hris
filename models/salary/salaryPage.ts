/** The Salary page (`hris-api` `PayDTOs`, SALARY_DESIGN.md § 7.3). */
import type { FilterDTO } from "@/models/user/fields";
import type { PayPeriodDTO, PayPeriodStatus } from "./payPeriods";
import type { SalaryBasis, SalaryChangeKind } from "./salary";

export type SalaryRef = { id: string; name: string };

/** A row's person. Email, department, teams and office only for a reader who may see those columns. */
export type SalaryPagePersonDTO = {
  id: string;
  fullName: string;
  firstName: string;
  lastName: string;
  email: string | null;
  avatarUrl: string | null;
  department: SalaryRef | null;
  teams: SalaryRef[] | null;
  office: SalaryRef | null;
};

export type PeriodRefDTO = { start: string; end: string; status: PayPeriodStatus };

export type CurrencyCountDTO = { currency: string; people: number };

/** One person in one currency: the person, then the period's fields (the backend's `{person, pay}` flattened). */
export type PayPeriodRowDTO = PayPeriodDTO & { person: SalaryPagePersonDTO };

export type PayPageTotalDTO = {
  currency: string;
  people: number;
  toBePaid: number;
  salary: number;
  takenOff: number;
  added: number;
};

/**
 * The Pay period tab. `currencies` counts people per currency over search and filters, before the currency pick;
 * `rows` (A–Z by first name) and `totals` after it. `next` is null on the current period — there are no future ones.
 */
export type PayPeriodReportDTO = {
  period: PeriodRefDTO;
  previous: PeriodRefDTO | null;
  next: PeriodRefDTO | null;
  currencies: CurrencyCountDTO[];
  rows: PayPeriodRowDTO[];
  totals: PayPageTotalDTO[];
};

export type SalariesRowDTO = {
  person: SalaryPagePersonDTO;
  current: { amount: number; currency: string; basis: SalaryBasis; effectiveFrom: string };
  lastChange: { kind: SalaryChangeKind; percent: number | null } | null;
  since: string | null;
  next: { amount: number; currency: string; effectiveFrom: string } | null;
};

/** Totals over MONTH-basis rows only (SL17): a month; a year is × 12 on the screen. */
export type SalariesTotalDTO = { currency: string; people: number; monthly: number };

export type SalariesReportDTO = { currencies: CurrencyCountDTO[]; rows: SalariesRowDTO[]; totals: SalariesTotalDTO[] };

/** Totals by currency (PP15): the period's counts and sums, without the rows. */
export type PayTotalsDTO = { period: PeriodRefDTO; currencies: CurrencyCountDTO[]; totals: PayPageTotalDTO[] };

/** What both tabs are asked: search (≥ 2 characters), the People table's filter rows, a currency pick. */
export type SalaryPageQuery = {
  q?: string | null;
  filters?: FilterDTO[] | null;
  currency?: string | null;
};

export type PayPeriodQuery = SalaryPageQuery & {
  /** A period's first day; absent opens on the last finished period (Q7). */
  periodStart?: string | null;
};

/** The current view as a file (§ 7.4). `unit` is the Salaries tab's Month / Year. */
export type SalaryExportRequest = PayPeriodQuery & {
  tab: "PAY_PERIOD" | "SALARIES";
  unit?: "MONTH" | "YEAR";
};

/** The names the Salary screens import — the same types. */
export type SalaryPersonDTO = SalaryPagePersonDTO;
export type SalaryPayPeriodReportDTO = PayPeriodReportDTO;
export type SalaryPayPeriodRowDTO = PayPeriodRowDTO;
export type SalarySalariesReportDTO = SalariesReportDTO;
export type SalarySalariesRowDTO = SalariesRowDTO;
