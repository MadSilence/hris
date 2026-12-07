import type { FilterDTO } from "@/models/user/fields";

export type ViewSort = { fieldId: string; dir: "asc" | "desc" } | null;

/**
 * What a saved People view keeps: the columns in their order, the filters, the sort and the grouping. Stored JSON that
 * nothing on the server checks beyond the reader's field access, so `grouping` is read through `parseGrouping` — a view
 * saved before People could group has no key and reopens flat.
 */
export type ViewPayload = {
  columns: string[];
  filters: FilterDTO[];
  sort: ViewSort;
  grouping?: "DEPARTMENT" | "TEAM" | "OFFICE" | null;
};

/** A saved People view — its author's alone, shared by a link that carries the state. Listed in the author's order. */
export type PeopleView = {
  id: string;
  name: string;
  /** Already stripped by the server to what this reader may see. */
  payload: ViewPayload;
  /** Its place in its owner's row, 0 first. */
  position?: number;
  /** How many fields of the definition the server took out for this reader. The ids are not sent. */
  hiddenFieldCount?: number;
  createdAt?: string;
  updatedAt?: string;
};
