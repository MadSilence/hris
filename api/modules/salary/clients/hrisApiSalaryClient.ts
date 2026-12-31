import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  CompanyOvertime,
  CompanyOvertimeChange,
  PayPeriodDTO,
  PayPeriodsDTO,
  CurrencyCountDTO,
  PayPageTotalDTO,
  PeriodRefDTO,
  SalariesReportDTO,
  SalaryChangeResult,
  SalaryChangesDTO,
  SalaryChangeUpdate,
  SalaryChangeWrite,
  SalaryExportRequest,
  SalaryExtraDTO,
  SalaryExtraWrite,
  SalaryOverviewDTO,
  SalaryPagePersonDTO,
  SalaryPageQuery,
  PayPeriodQuery,
  OvertimeChange,
  PersonOvertime,
} from "@/models/salary";

/** The Pay period tab as the backend answers it: a row is `{person, pay}` (the service flattens it). */
export type PayReportWire = {
  period: PeriodRefDTO;
  previous: PeriodRefDTO | null;
  next: PeriodRefDTO | null;
  currencies: CurrencyCountDTO[];
  rows: { person: SalaryPagePersonDTO; pay: PayPeriodDTO }[];
  totals: PayPageTotalDTO[];
};

const body = <T extends object>(value: T): Record<string, unknown> => value as unknown as Record<string, unknown>;
const yearQuery = (year: number | null | undefined) => (year === null || year === undefined ? "" : `?year=${year}`);

/** The salary module's backend URLs (`/users/{id}/salary/**`, `/salary/**`), one method per endpoint. No logic. */
export class HrisApiSalaryClient {
  overview = (userId: string) => hrisApiClient.get<SalaryOverviewDTO>(`/users/${userId}/salary`);
  companyOvertime = () => hrisApiClient.get<CompanyOvertime>("/company/overtime-rule");
  updateCompanyOvertime = (change: CompanyOvertimeChange) =>
    hrisApiClient.put<CompanyOvertime>("/company/overtime-rule", body(change));
  overtime = (userId: string) => hrisApiClient.get<PersonOvertime>(`/users/${userId}/overtime`);
  updateOvertime = (userId: string, change: OvertimeChange) =>
    hrisApiClient.put<PersonOvertime>(`/users/${userId}/overtime`, body(change));
  cancelPlannedOvertime = (userId: string) =>
    hrisApiClient.delete<PersonOvertime>(`/users/${userId}/overtime/planned`);
  changes = (userId: string, year?: number | null) =>
    hrisApiClient.get<SalaryChangesDTO>(`/users/${userId}/salary/changes${yearQuery(year)}`);
  payPeriods = (userId: string, year?: number | null) =>
    hrisApiClient.get<PayPeriodsDTO>(`/users/${userId}/salary/pay-periods${yearQuery(year)}`);

  createChange = (userId: string, write: SalaryChangeWrite) =>
    hrisApiClient.post<SalaryChangeResult>(`/users/${userId}/salary/changes/create`, body(write));
  updateChange = (userId: string, changeId: string, update: SalaryChangeUpdate) =>
    hrisApiClient.patch<SalaryChangeResult>(`/users/${userId}/salary/changes/${changeId}`, body(update));
  deleteChange = (userId: string, changeId: string) =>
    hrisApiClient.post<void>(`/users/${userId}/salary/changes/${changeId}/delete`, {});

  createExtra = (userId: string, write: SalaryExtraWrite) =>
    hrisApiClient.post<SalaryExtraDTO>(`/users/${userId}/salary/extras/create`, body(write));
  updateExtra = (userId: string, extraId: string, write: SalaryExtraWrite) =>
    hrisApiClient.patch<SalaryExtraDTO>(`/users/${userId}/salary/extras/${extraId}`, body(write));
  deleteExtra = (userId: string, extraId: string) =>
    hrisApiClient.post<void>(`/users/${userId}/salary/extras/${extraId}/delete`, {});

  payReport = (query: PayPeriodQuery) => hrisApiClient.post<PayReportWire>("/salary/pay-periods/report", body(query));
  salariesReport = (query: SalaryPageQuery) => hrisApiClient.post<SalariesReportDTO>("/salary/salaries/report", body(query));

  /** The file, unread — Java names it and the route streams it through. */
  exportView = (request: SalaryExportRequest & { format: "csv" | "xlsx" }): Promise<Response> =>
    hrisApiClient.postForBinary(`/salary/export?format=${request.format}`, request);
}

export const hrisApiSalaryClient = new HrisApiSalaryClient();
