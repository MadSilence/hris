import type { FieldDTO } from "@/models/user/fields";

/**
 * What the People table can be ordered by — one answer for the header, the saved views and the share link, and it is
 * the backend's: `GET /users/fields` marks each field `sortable`, computed where the sort executes. Keep no copy of
 * those lists here: the search silently falls back to the first name for a key it does not know.
 */
type SortableMeta = Pick<FieldDTO, "sortable">;

/**
 * The sort key a column's header sends, or null. A custom attribute sorts by its full id (`attr:<uuid>`). Without
 * the field's metadata the header stays inert rather than fall back to the first name.
 */
export function sortKeyForColumn(columnId: string, meta?: SortableMeta | null): string | null {
  if (!meta?.sortable) return null;
  if (columnId.startsWith("sys:")) return columnId.slice(4);
  if (columnId.startsWith("attr:")) return columnId;
  return null;
}

/**
 * Whether a saved sort still applies for this reader: the field must be among the fields they may see
 * as a column (`visibleFields`) and still sort. An attribute the reader cannot see is refused by the
 * backend (SG00005), because the order of the rows would read the hidden value out.
 */
export function isSortKeyAvailable(sortKey: string, visibleFields: FieldDTO[]): boolean {
  const columnId = sortKey.startsWith("attr:") ? sortKey : `sys:${sortKey}`;
  const field = visibleFields.find((f) => f.id === columnId);
  return !!field && sortKeyForColumn(field.id, field) === sortKey;
}
