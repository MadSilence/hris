import type { ReportDataset, ReportDefinition, ReportMeasure } from "@/api/modules/reports/dto";
import type { FilterDTO } from "@/models/user/fields";
import type { PropertySchema } from "../operation";
import { REPORT_DATASETS } from "./listReportFields";
import { parseFilter } from "./searchPeople";

export type MeasureArg = { id: string; field?: string };

/** The part of a report both run_report and explain_change are given: what is counted, and over whom. */
export type PopulationArgs = {
  dataset?: ReportDataset;
  filters?: string[];
  includeInactive?: boolean;
};

export const MEASURE_SCHEMA: PropertySchema = {
  type: "object",
  properties: {
    id: { type: "string", maxLength: 64, description: "A measure id from list_report_fields, e.g. headcount." },
    field: { type: "string", maxLength: 100, description: "The field a measure such as avg or sum is taken over." },
  },
  required: ["id"],
  additionalProperties: false,
};

export const POPULATION_SCHEMA: Record<string, PropertySchema> = {
  dataset: { type: "string", enum: REPORT_DATASETS, description: "PEOPLE when not given." },
  filters: {
    type: "array",
    maxItems: 10,
    items: {
      type: "string",
      maxLength: 500,
      description: "Who the report is about, written as for search_people: field:op:value[,value…].",
    },
  },
  includeInactive: { type: "boolean", description: "Count people who have left as well." },
};

export const toMeasure = (m: MeasureArg): ReportMeasure => ({ id: m.id, field: m.field ?? null });

/**
 * The definition's dataset and population, or the filter that names no operator — said back rather than sent to Java,
 * which would refuse the whole report over it.
 */
export const toPopulation = (
  args: PopulationArgs,
): { definition: Pick<ReportDefinition, "definitionVersion" | "dataset" | "population"> } | { unreadable: string } => {
  const filters: FilterDTO[] = [];
  for (const text of args.filters ?? []) {
    const filter = parseFilter(text);
    if (!filter) return { unreadable: text };
    filters.push(filter);
  }
  return {
    definition: {
      definitionVersion: 1,
      dataset: args.dataset ?? "PEOPLE",
      population: { filters, includeInactive: args.includeInactive ?? false },
    },
  };
};

export const unreadableFilter = (text: string) => ({
  error: { code: "INVALID_ARGUMENTS", message: `The filter "${text}" names no operator.` },
});
