import type { BulkEditTarget } from "@/components/modules/organization/components/BulkEdit/BulkEditModal";
import type { DraftVisibility, FilterDTO, SampleVisibility } from "@/models/user/fields";

type TableQuery = {
  filters: FilterDTO[];
  q?: string | null;
  drafts?: DraftVisibility | null;
  samples?: SampleVisibility | null;
};

/**
 * Whether to offer "Select all N": anybody is held and the table holds more than that — or the whole set is already
 * chosen, so the bar says so and offers to clear it.
 */
export function offersAllMatching(
  selectedIds: ReadonlySet<string>,
  matchingCount: number | null,
  allMatching: boolean,
): boolean {
  return selectedIds.size > 0 && matchingCount != null && (allMatching || matchingCount > selectedIds.size);
}

/**
 * What a bulk operation is sent: the ids held, or — once the whole set is chosen — the table's own query, *Hide
 * samples* included, which the backend resolves exactly as the table shows it (`Mode.TABLE`). The ids would be only
 * the rows loaded so far.
 */
export function bulkTargetFor(allMatching: boolean, selectedIds: ReadonlySet<string>, query: TableQuery): BulkEditTarget {
  return allMatching
    ? { kind: "segment", filters: query.filters, q: query.q ?? null, drafts: query.drafts ?? null, samples: query.samples ?? null }
    : { kind: "ids", userIds: Array.from(selectedIds) };
}

/** The rows shown ticked: once "Select all N" is taken every loaded row, not only the ones ticked by hand. */
export function shownSelection(
  allMatching: boolean,
  loadedIds: readonly string[],
  selectedIds: Set<string>,
): Set<string> {
  return allMatching ? new Set(loadedIds) : selectedIds;
}

/** The number the topbar and the confirmation show. */
export function heldCountFor(allMatching: boolean, selectedIds: ReadonlySet<string>, matchingCount: number | null): number {
  return allMatching && matchingCount != null ? matchingCount : selectedIds.size;
}
