import {
  REPORT_RELATIVE_DATES,
  type ReportDataset,
  type ReportDateRef,
  type ReportDefinition,
  type ReportMeasure,
} from "@/api/modules/reports/dto";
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

const DATE_REF = /^(\d{4}-\d{2}-\d{2}|[A-Z_]+)\s*([+-]\s*P(?:\d+Y)?(?:\d+M)?(?:\d+W)?(?:\d+D)?)?$/;

/** A date as a filter writes it: a day, or an anchor with an offset — `TODAY-P29D`. Null when it is neither. */
export const parseDateRef = (text: string): ReportDateRef | null => {
  const [, day, shift] = DATE_REF.exec(text.trim()) ?? [];
  if (!day || shift?.endsWith("P")) return null;
  const offset = shift ? { offset: shift.replace(/\s/g, "").replace(/^\+/, "") } : {};
  if (/^\d/.test(day)) return { date: day, ...offset };
  const relative = REPORT_RELATIVE_DATES.find((r) => r === day);
  return relative ? { relative, ...offset } : null;
};

/** A date back in the words {@link parseDateRef} reads. */
export const dateRefText = (ref: ReportDateRef | null | undefined): string | undefined => {
  const day = ref?.date ?? ref?.relative;
  if (!day) return undefined;
  const offset = ref?.offset;
  return offset ? `${day}${/^[+-]/.test(offset) ? "" : "+"}${offset}` : day;
};

/** Said of every date a report takes, so one that should keep moving is not given as today's day. */
export const DATE_REF_WORDS = `YYYY-MM-DD, or a date that moves with the day the report is read: ${REPORT_RELATIVE_DATES.join(", ")}, each with an offset if needed, as TODAY-P29D or TODAY+P8W.`;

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
