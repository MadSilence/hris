import type { DraftVisibility, FilterDTO, SampleVisibility } from "@/models/user/fields";

export type PeopleExportFormat = "csv" | "xlsx";

/**
 * The body of `POST /users/export`. `columns` are a request, not a grant: the backend drops what the caller may not
 * read; with `allColumns` it takes every readable column, these first.
 */
export type PeopleExportRequest = {
  q?: string | null;
  sortField?: string | null;
  sortDir?: "asc" | "desc" | null;
  filters?: FilterDTO[] | null;
  drafts?: DraftVisibility | null;
  samples?: SampleVisibility | null;
  columns: string[];
  allColumns: boolean;
  format: PeopleExportFormat;
};
