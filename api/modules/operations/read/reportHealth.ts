import { hrisApiReportsService } from "@/api/modules/reports/services";
import type { OperationError } from "../operation";
import { healthDataAllowed } from "../healthScope";
import type { MeasureArg, PopulationArgs } from "./reportDefinition";

type Asked = PopulationArgs & { measures?: MeasureArg[]; measure?: MeasureArg; groupBy?: { field: string }[] };

const refusal: OperationError = {
  error: {
    code: "HEALTH_DATA_WITHHELD",
    message:
      "Sick leave and the kind of a leave are health data, which this company has not allowed here, not even as totals. " +
      "Say so, and that whoever may see it finds it in Reports. Time away as a whole can be reported.",
  },
};

/**
 * A report that would tell who was ill, or how much, is refused while the company has not allowed health data. Which
 * measures and fields do is the server's mark in the dataset's catalogue; a catalogue that cannot be read refuses all.
 */
export const healthRefusal = async ({ dataset, measures = [], measure, groupBy = [], filters = [] }: Asked): Promise<OperationError | null> => {
  if (healthDataAllowed()) return null;
  const catalogue = await hrisApiReportsService.datasets(dataset ?? "PEOPLE");
  const marked = (list: { id: string; health?: boolean }[]) => new Set(list.filter((x) => x.health).map((x) => x.id));
  const healthMeasures = marked(catalogue.measures);
  const healthFields = marked(catalogue.fields);
  const asked = [...measures, ...(measure ? [measure] : [])];
  const told =
    asked.some((m) => healthMeasures.has(m.id) || healthFields.has(m.field ?? "")) ||
    groupBy.some((g) => healthFields.has(g.field)) ||
    filters.some((text) => [...healthFields].some((field) => text.trim().startsWith(`${field}:`)));
  return told ? refusal : null;
};
