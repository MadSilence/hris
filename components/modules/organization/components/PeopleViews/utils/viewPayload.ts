import { isReadCompanyWide } from "@/models/user/fields";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import type { ColumnItem } from "@/models/userTable";
import type { ViewPayload, ViewSort } from "@/models/peopleView";
import { NAME_COLUMN } from "@/components/modules/organization/components/PeopleTable/nameColumn";
import { isSortKeyAvailable } from "@/components/modules/organization/components/PeopleTable/peopleSort";
import { parseGrouping, type PeopleGrouping } from "@/components/ui/Grouping";

export function extractPayload(
  visibleColumns: ColumnItem[],
  filters: FilterDTO[],
  sort: ViewSort,
  grouping: PeopleGrouping | null = null,
): ViewPayload {
  return {
    columns: visibleColumns.map((c) => c.id),
    filters: filters ?? [],
    sort: sort ?? null,
    grouping,
  };
}

export type AppliedView = {
  columns: ColumnItem[];
  filters: FilterDTO[];
  sort: ViewSort;
  /** Flat for a view saved before People could group, or one whose stored value is not a grouping. */
  grouping: PeopleGrouping | null;
  dropped: number;
};

/**
 * A stored filter, cut down to the fields a filter has today. A view replays its JSON into a request body
 * the backend reads strictly, so a key that has since left FilterDTO would refuse the whole search; the
 * view is cleaned when it is opened instead.
 */
const cleanFilter = (f: FilterDTO): FilterDTO => {
  const clean: FilterDTO = { field: f.field, op: f.op };
  if (f.value !== undefined) clean.value = f.value;
  if (f.valueTo !== undefined) clean.valueTo = f.valueTo;
  if (f.values !== undefined) clean.values = f.values;
  if (f.includeEmpty !== undefined) clean.includeEmpty = f.includeEmpty;
  return clean;
};

/**
 * @param visibleFields the fields this reader may have as columns
 * @param catalogue every field the server named, columns or not: a filter on one the reader may not see is dropped, or
 *   the server would refuse the whole list
 */
export function applyPayload(payload: ViewPayload, visibleFields: FieldDTO[], catalogue: FieldDTO[] = visibleFields): AppliedView {
  const byId = new Map(visibleFields.map((f) => [f.id, f]));

  const toCol = (f: FieldDTO, checked: boolean): ColumnItem => ({
    id: f.id,
    label: f.label ?? f.key ?? f.id,
    checked,
    group: f.isSystem ? "system" : "other",
  });

  const wanted = (payload.columns ?? []).filter((id) => byId.has(id));
  const wantedSet = new Set(wanted);
  const droppedCols = (payload.columns ?? []).length - wanted.length;

  const columns: ColumnItem[] = [];
  for (const id of wanted) columns.push(toCol(byId.get(id)!, true));
  for (const f of visibleFields) if (!wantedSet.has(f.id)) columns.push(toCol(f, false));

  const pinned = columns.find((c) => c.id === NAME_COLUMN);
  if (pinned) pinned.checked = true;

  const inCatalogue = new Map(catalogue.map((f) => [f.id, f]));
  const keptFilters = (payload.filters ?? [])
    .filter((f) => {
      if (!f?.field) return false;
      if (f.field.startsWith("attr:")) return byId.has(f.field);
      const known = inCatalogue.get(f.field);
      return !known || isReadCompanyWide(known);
    })
    .map(cleanFilter);
  const droppedFilters = (payload.filters ?? []).length - keptFilters.length;

  // The table's own list of sortable columns, not a copy. An attribute sort needs the field among the reader's
  // visible ones. A sort with no field id — a view written by another client, or by hand — is no sort.
  const sortField = typeof payload.sort?.fieldId === "string" ? payload.sort.fieldId : null;
  const sort: ViewSort =
    payload.sort && sortField && isSortKeyAvailable(sortField, visibleFields)
      ? { fieldId: sortField, dir: payload.sort.dir === "desc" ? "desc" : "asc" }
      : null;
  const droppedSort = payload.sort && !sort && sortField?.startsWith("attr:") ? 1 : 0;

  return {
    columns,
    filters: keptFilters,
    sort,
    grouping: parseGrouping(payload.grouping),
    dropped: droppedCols + droppedFilters + droppedSort,
  };
}
