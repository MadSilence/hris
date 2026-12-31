import type { OperationError } from "../operation";
import { healthDataAllowed } from "../healthScope";
import type { MeasureArg, PopulationArgs } from "./reportDefinition";

/** What a report tells about illness: the measures of sick leave, and the field that says what kind a leave was. */
export const HEALTH_MEASURES: ReadonlySet<string> = new Set(["sick_days", "sick_spells", "bradford_factor"]);
export const HEALTH_FIELDS: ReadonlySet<string> = new Set(["time_off:category"]);

type Asked = PopulationArgs & { measures?: MeasureArg[]; measure?: MeasureArg; groupBy?: { field: string }[] };

const refusal: OperationError = {
  error: {
    code: "HEALTH_DATA_WITHHELD",
    message:
      "Sick leave and the kind of a leave are health data, which this company has not allowed here, not even as totals. " +
      "Say so, and that whoever may see it finds it in Reports. Time away as a whole can be reported.",
  },
};

/** A report that would tell who was ill, or how much, is refused while the company has not allowed health data. */
export const healthRefusal = ({ measures = [], measure, groupBy = [], filters = [] }: Asked): OperationError | null => {
  if (healthDataAllowed()) return null;
  const asked = [...measures, ...(measure ? [measure] : [])];
  const told =
    asked.some((m) => HEALTH_MEASURES.has(m.id) || HEALTH_FIELDS.has(m.field ?? "")) ||
    groupBy.some((g) => HEALTH_FIELDS.has(g.field)) ||
    filters.some((text) => [...HEALTH_FIELDS].some((field) => text.trim().startsWith(`${field}:`)));
  return told ? refusal : null;
};

/** Java breaks a change down along every field, the kind of leave among them. */
export const withoutHealthFields = <T extends { field: string }>(drivers: T[]): T[] =>
  healthDataAllowed() ? drivers : drivers.filter((d) => !HEALTH_FIELDS.has(d.field));
