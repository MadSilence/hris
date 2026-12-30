import type { DraftVisibility, FilterDTO } from "@/models/user/fields";

export const filtersByStatus = (filters: FilterDTO[] | null | undefined): boolean =>
  (filters ?? []).some((f) => f.field === "sys:status");

/** Whom the People table holds: the people who work here now, unless it is filtered by status. */
export const peopleHeld = (filters: FilterDTO[] | null | undefined): DraftVisibility | null =>
  filtersByStatus(filters) ? null : "WORKING";
