import type { DraftVisibility, FilterDTO, SampleVisibility } from "@/models/user/fields";

export type BulkOperation = "SET" | "CLEAR" | "ADD" | "REMOVE";

export type BulkEditSegment = {
  filters: FilterDTO[];
  excludeUserIds?: string[];
  /**
   * Ignored by bulk edit, which resolves every segment as the People table shows it — not-started and
   * archived people included (`SegmentResolverService.Mode.TABLE`).
   */
  includeInactive?: boolean;
  /** The table's search term, drafts segment and *Hide samples*, so the segment is the table's exact set. */
  q?: string | null;
  drafts?: DraftVisibility | null;
  samples?: SampleVisibility | null;
};

export type BulkEditRequest = {
  userIds?: string[];
  segment?: BulkEditSegment;
  field: string;
  operation: BulkOperation;
  value?: unknown;
  /** Sent on the retry, after the user has seen who falls outside their access and chosen to go on. */
  confirmPartial?: boolean;
};

/** Someone the actor's access does not reach, named so the dialog can list them. */
export type BulkEditBlockedTarget = {
  userId: string;
  firstName?: string | null;
  preferredName?: string | null;
  lastName?: string | null;
  email: string;
};

export type BulkEditResult = {
  /** `out_of_scope` means nothing was written yet — the caller has to decide. */
  mode: "sync" | "async" | "out_of_scope";
  updated?: number;
  skipped?: number;
  failed?: number;
  jobId?: string;
  allowedCount?: number;
  blocked?: BulkEditBlockedTarget[];
};
