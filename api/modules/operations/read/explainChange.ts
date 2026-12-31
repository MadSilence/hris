import { hrisApiReportsService } from "@/api/modules/reports/services";
import { reportMeasureKey } from "@/api/modules/reports/dto";
import type { Operation } from "../operation";
import {
  MEASURE_SCHEMA,
  POPULATION_SCHEMA,
  toMeasure,
  toPopulation,
  unreadableFilter,
  type MeasureArg,
  type PopulationArgs,
} from "./reportDefinition";
import { healthRefusal } from "./reportHealth";

type Args = PopulationArgs & { measure: MeasureArg; from: string; to: string };

/**
 * A measure's change between two dates, broken down by Java. Every number here is the API's: a model that words a
 * change it computed itself states figures no report holds.
 */
export const explainChange: Operation<Args> = {
  name: "explain_change",
  description:
    "Explains how a measure changed between two dates: its value before and after, and the groups that moved it most " +
    "along every field you may use. A measure that counts what happens over a period (previousFrom is given) is compared with the range of the same length " +
    "just ahead of from; any other as of the two dates. Money is given per currency, never added across them. " +
    "Word these numbers; never compute others from them.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "switched",
  inputSchema: {
    type: "object",
    properties: {
      ...POPULATION_SCHEMA,
      measure: MEASURE_SCHEMA,
      from: { type: "string", format: "date" },
      to: { type: "string", format: "date" },
    },
    required: ["measure", "from", "to"],
    additionalProperties: false,
  },
  handler: async (args) => {
    const refusal = await healthRefusal(args);
    if (refusal) return refusal;
    const population = toPopulation(args);
    if ("unreadable" in population) return unreadableFilter(population.unreadable);
    const measure = toMeasure(args.measure);
    const change = await hrisApiReportsService.drivers({
      definition: { ...population.definition, measures: [measure] },
      measure: reportMeasureKey(measure),
      from: args.from,
      to: args.to,
    });
    return {
      measure: change.measure,
      label: change.label,
      from: change.from,
      to: change.to,
      previousFrom: change.previousFrom,
      before: change.before,
      after: change.after,
      delta: change.delta,
      ...(change.byCurrency ? { byCurrency: change.byCurrency } : {}),
      drivers: change.drivers.map((d) => ({
        field: d.field,
        label: d.label,
        top: d.top.map((c) => ({
          value: c.value,
          label: c.label,
          ...(c.currency ? { currency: c.currency } : {}),
          before: c.before,
          after: c.after,
          delta: c.delta,
        })),
      })),
    };
  },
};
