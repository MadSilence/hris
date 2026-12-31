import { hrisApiReportsService } from "@/api/modules/reports/services";
import type { ReportDataset } from "@/api/modules/reports/dto";
import type { Operation } from "../operation";

export const REPORT_DATASETS = ["PEOPLE", "TIME_OFF", "ATTENDANCE", "LIFECYCLE", "SALARY", "REVIEWS", "PUBLIC_HOLIDAYS"] as const satisfies readonly ReportDataset[];

/**
 * A dataset's fields and measures as this reader may use them. Whole, not cut: a report composed from part of the
 * catalogue names a field that is not there.
 */
export const listReportFields: Operation<{ dataset?: ReportDataset }> = {
  name: "list_report_fields",
  description:
    "Lists the fields and measures of a report dataset you may use: which fields can group a report, which can be measured, " +
    "where each field's history starts, whether it narrows the report to the people you may see it on, and whether each measure " +
    "is a stock (a value on a date) or a flow (events in a range). Call it before run_report. PEOPLE when no dataset is given.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: { dataset: { type: "string", enum: REPORT_DATASETS } },
    additionalProperties: false,
  },
  handler: async ({ dataset }) => {
    const catalogue = await hrisApiReportsService.datasets(dataset ?? "PEOPLE");
    return {
      dataset: catalogue.dataset,
      fields: catalogue.fields.map((f) => ({
        id: f.id,
        label: f.label,
        type: f.type,
        multi: f.multi,
        groupable: f.groupable,
        measurable: f.measurable,
        historic: f.historic,
        historyFrom: f.historyFrom ?? null,
        // PARTIAL: using the field narrows the report to the people the reader may see it on.
        reach: f.reach ?? null,
        buckets: f.buckets ?? null,
        options: f.options?.map((o) => ({ id: o.value, label: o.label })) ?? null,
      })),
      measures: catalogue.measures.map((m) => ({
        id: m.id,
        label: m.label,
        kind: m.kind,
        input: m.input,
        percent: m.percent,
      })),
    };
  },
};
