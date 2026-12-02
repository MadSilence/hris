import type { CompanyCalendarGroup, CompanyCalendarGrouping } from "@/models/calendar";
import {
  PEOPLE_GROUPINGS,
  availableGroupings as availablePeopleGroupings,
  bandTitle,
  groupingLabel as peopleGroupingLabel,
  parseGrouping,
  type CommonTranslator,
} from "@/components/ui/Grouping";
import type { FieldDTO } from "@/models/user/fields";

/**
 * Row grouping on the company calendar — the board's half. The dimensions, their names and who may group by which are
 * shared with the People table (`components/ui/Grouping`); what is the board's own is its groups as the server counts
 * them.
 */

export const CALENDAR_GROUPINGS: readonly CompanyCalendarGrouping[] = PEOPLE_GROUPINGS;

export const groupingLabel = (t: CommonTranslator, grouping: CompanyCalendarGrouping): string => peopleGroupingLabel(t, grouping);

/** A saved view's `grouping`, read defensively — see `parseGrouping`. */
export const parseCalendarGrouping = (value: unknown): CompanyCalendarGrouping | null => parseGrouping(value);

/** The groupings this reader may use — see the shared `availableGroupings`. */
export const availableGroupings = (fields: FieldDTO[] | undefined): CompanyCalendarGrouping[] => availablePeopleGroupings(fields);

/** The header text. The "no value" group is named after the dimension: "No team", never "None". */
export const groupTitle = (
  t: CommonTranslator,
  grouping: CompanyCalendarGrouping,
  group: CompanyCalendarGroup,
): string => bandTitle(t, grouping, group.id, group.name);

/** A stable key per group — the "no value" group has no id of its own. */
export const groupKey = (group: Pick<CompanyCalendarGroup, "id">): string => group.id ?? "__none__";

/** How many rows a group shows as placeholders while its first page loads. */
export const placeholderRowCount = (count: number): number => Math.max(1, Math.min(count, 5));
