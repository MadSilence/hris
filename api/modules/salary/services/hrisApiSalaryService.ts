import { hrisApiSalaryClient } from "@/api/modules/salary/clients";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";
import type {
  OvertimeChange,
  PayPeriodQuery,
  PayPeriodReportDTO,
  PayTotalsDTO,
  SalariesReportDTO,
  SalaryChangeUpdate,
  SalaryChangeWrite,
  SalaryExportRequest,
  SalaryExtraWrite,
  SalaryPagePersonDTO,
  SalaryPageQuery,
} from "@/models/salary";

const person = (p: SalaryPagePersonDTO): SalaryPagePersonDTO => ({ ...p, avatarUrl: resolveBackendAssetUrl(p.avatarUrl) });

/** Search shorter than two characters is no search; an empty filter list is none. */
const query = <Q extends SalaryPageQuery>(q: Q): Q => ({
  ...q,
  q: q.q?.trim() ? q.q.trim() : null,
  filters: q.filters?.length ? q.filters : null,
  currency: q.currency?.trim() ? q.currency.trim().toUpperCase() : null,
});

/**
 * The seam for salary: every transport calls this. Nothing is filtered here — who may read whose pay, and what the page's
 * rows are, is Java's answer (`SalaryAccess`). The Pay period tab's rows are flattened to `{...period, person}`.
 */
export class HrisApiSalaryService {
  overview = (userId: string) => hrisApiSalaryClient.overview(userId);
  overtime = (userId: string) => hrisApiSalaryClient.overtime(userId);
  /** The person's terms from a day on; the company's own terms end the exception, and they follow the company again. */
  updateOvertime = (userId: string, { terms, from }: OvertimeChange) => {
    const { leaveTypeName: _name, ...write } = terms;
    return hrisApiSalaryClient.updateOvertime(userId, { terms: { ...write, leaveTypeName: null }, from });
  };
  cancelPlannedOvertime = (userId: string) => hrisApiSalaryClient.cancelPlannedOvertime(userId);
  changes = (userId: string, year?: number | null) => hrisApiSalaryClient.changes(userId, year);
  payPeriods = (userId: string, year?: number | null) => hrisApiSalaryClient.payPeriods(userId, year);

  createChange = (userId: string, write: SalaryChangeWrite) => hrisApiSalaryClient.createChange(userId, write);
  updateChange = (userId: string, changeId: string, update: SalaryChangeUpdate) =>
    hrisApiSalaryClient.updateChange(userId, changeId, update);
  deleteChange = (userId: string, changeId: string) => hrisApiSalaryClient.deleteChange(userId, changeId);
  createExtra = (userId: string, write: SalaryExtraWrite) => hrisApiSalaryClient.createExtra(userId, write);
  updateExtra = (userId: string, extraId: string, write: SalaryExtraWrite) =>
    hrisApiSalaryClient.updateExtra(userId, extraId, write);
  deleteExtra = (userId: string, extraId: string) => hrisApiSalaryClient.deleteExtra(userId, extraId);

  payPeriodReport = async (q: PayPeriodQuery): Promise<PayPeriodReportDTO> => {
    const wire = await hrisApiSalaryClient.payReport({ ...query(q), periodStart: q.periodStart ?? null });
    return { ...wire, rows: wire.rows.map((r) => ({ ...r.pay, person: person(r.person) })) };
  };

  salariesReport = async (q: SalaryPageQuery): Promise<SalariesReportDTO> => {
    const report = await hrisApiSalaryClient.salariesReport(query(q));
    return { ...report, rows: report.rows.map((r) => ({ ...r, person: person(r.person) })) };
  };

  /** Totals by currency: the whole period, no search, no filters, no currency pick — and no rows. */
  totals = async (periodStart: string | null): Promise<PayTotalsDTO> => {
    const wire = await hrisApiSalaryClient.payReport({ periodStart, q: null, filters: null, currency: null });
    return { period: wire.period, currencies: wire.currencies, totals: wire.totals };
  };

  exportView = (request: SalaryExportRequest, format: "csv" | "xlsx"): Promise<Response> =>
    hrisApiSalaryClient.exportView({ ...query(request), tab: request.tab, unit: request.unit,
      periodStart: request.periodStart ?? null, format });
}

export const hrisApiSalaryService = new HrisApiSalaryService();
