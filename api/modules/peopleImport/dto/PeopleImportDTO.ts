/**
 * People import, as the backend answers it after every step (`PeopleImportDTO.java`). The page keeps
 * no state of its own: a reload lands on the step `status` says.
 */
export type PeopleImportStatus =
  | "UPLOADED"
  | "MAPPED"
  | "CHECKED"
  /** Waiting for the files before it in its batch. */
  | "QUEUED"
  | "APPLYING"
  | "COMPLETED"
  | "COMPLETED_WITH_FAILURES"
  | "FAILED"
  | "DISCARDED";

/** What the file brings in. */
export type PeopleImportKind = "PEOPLE_CREATE" | "ORG_STRUCTURE" | "LEAVE_BALANCES" | "PAST_LEAVES";

export type PeopleImportDateFormat = "ISO" | "DMY_DOT" | "DMY_SLASH" | "MDY_SLASH";

export type PeopleImportDecimalSeparator = "DOT" | "COMMA";

export type PeopleImportFieldDTO = {
  id: string;
  header: string;
  required: boolean;
};

/** What only this kind of file knows after its check; empty before it. */
export type PeopleImportSummary = {
  departments?: number;
  teams?: number;
  toSet?: number;
  toAdd?: number;
  unchanged?: number;
  /** Kinds of leave with balances and no policy to put them in; a null `choice` is still to be made. */
  policies?: PeopleImportPolicyNeed[];
  policyOptions?: { id: string; name: string }[];
};

/** Makes a policy instead of using one the company has. */
export const NEW_POLICY = "NEW";

export type PeopleImportPolicyNeed = {
  key: string;
  leaveType: string;
  policy: string;
  newLeaveType: boolean;
  people: number;
  yearlyDays: string | null;
  mayMake: boolean;
  /** A policy's id, `NEW_POLICY`, or null when the caller may do neither. */
  suggested: string | null;
  choice: string | null;
};

export type PeopleImportDTO = {
  id: string;
  /** The files brought in together share it. */
  batchId: string;
  kind: PeopleImportKind;
  /** Sent back with every edit and with Import; a stale one is refused (IMP00113). */
  version: number;
  fileName: string;
  fileFormat: "CSV" | "XLSX";
  status: PeopleImportStatus;
  headers: string[];
  /** Column index (as text) → field id. A column left out is not imported. */
  mapping: Record<string, string>;
  dateFormat: PeopleImportDateFormat;
  decimalSeparator: PeopleImportDecimalSeparator;
  inviteAfter: boolean;
  rowCount: number;
  errorRowCount: number;
  startLaterCount: number;
  withoutEmailCount: number;
  createdCount: number;
  failedCount: number;
  invitedCount: number;
  processedCount: number;
  /** Balances already at their target when the file was applied. */
  unchangedCount: number;
  summary: PeopleImportSummary;
  errorDetail: string | null;
  /** What this caller may map a column to, in template order. */
  fields: PeopleImportFieldDTO[];
  /** The text-date choices, each with the fourth of March 2026 written that way. */
  dateFormats: { value: PeopleImportDateFormat; example: string }[];
  canInvite: boolean;
  createdAt: string;
  checkedAt: string | null;
  finishedAt: string | null;
  /** Who last changed a row in the preview editor, and when. */
  lastEditedByName: string | null;
  lastEditedAt: string | null;
};

export type PeopleImportCellErrorDTO = {
  /** The column index, or null when the error belongs to the row as a whole. */
  column: number | null;
  columnHeader: string | null;
  code: string;
  params: string[];
};

export type PeopleImportRowDTO = {
  rowNumber: number;
  name: string | null;
  status: "PENDING" | "CREATED" | "UNCHANGED" | "FAILED";
  userId: string | null;
  /** What the row created or changed: an org unit, a balance. */
  objectId: string | null;
  /** The row's cells as text, by column index — what the preview editor edits. */
  cells: (string | null)[];
  /** What the check found the row would do: a balance's `current`, `target`, `difference`, `unit`, `asOf`. */
  preview: Record<string, string | number | boolean | null> | null;
  errors: PeopleImportCellErrorDTO[];
};

/** `PATCH /people-imports/{id}` — refused with `IMP00113` when `version` is not the import's, because somebody else saved first. */
export type PeopleImportUpdateRequest = {
  version: number;
  mapping?: Record<string, string>;
  dateFormat?: PeopleImportDateFormat;
  decimalSeparator?: PeopleImportDecimalSeparator;
  inviteAfter?: boolean;
  /** Balances only: a need's `key` → a policy's id or `NEW_POLICY`. */
  policyChoices?: Record<string, string>;
};

/** One file of an upload: the import it became, or the business code of why it did not. An archive answers with several. */
export type PeopleImportFileResultDTO = {
  fileName: string;
  file: PeopleImportDTO | null;
  code: string | null;
  params: string[] | null;
};

/** `POST /people-imports/{id}/rows` — the preview editor. */
export type PeopleImportRowsEditRequest = {
  version: number;
  edits: { rowNumber: number; column: number; value: string | null }[];
  removeRows: number[];
};
