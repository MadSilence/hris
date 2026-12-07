import type { ActivityCatalog, ActivityLogEntry, ActivityLogPage } from "@/models/activityLog";

/**
 * The journal's DTOs are the models: a row is a record of what happened, and a BFF that reshaped it on the way would
 * be editing the record.
 */
export type ActivityLogEntryDTO = ActivityLogEntry;
export type ActivityLogPageDTO = ActivityLogPage;
export type ActivityCatalogDTO = ActivityCatalog;
