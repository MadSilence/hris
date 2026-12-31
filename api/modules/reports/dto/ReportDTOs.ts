import type { FilterDTO } from "@/models/user/fields";
import type { ExportFormat } from "@/api/utils/exportResponse";
import type { ReportDataset, ReportDefinition, ReportTime } from "./ReportDefinition";

/** Mirrors `ReportDTOs` on the backend: the reports API's requests and answers. */

/** What the caller may do with a report. */
export type ReportLevel = "OWNER" | "EDIT" | "VIEW";

export type ReportDTO = {
  id: string;
  version: string;
  name: string;
  description?: string;
  definition: ReportDefinition;
  ownerUserId?: string;
  ownerName?: string;
  level: ReportLevel;
  templateKey?: string;
  templateVersion?: number;
  /** Whether it is shared with anybody — the owner's view of it. */
  shared?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

/** One line of the list — without the definition, which can be long. */
export type ReportSummaryDTO = {
  id: string;
  name: string;
  description?: string;
  shape?: string;
  dataset?: string;
  ownerUserId?: string;
  ownerName?: string;
  level: ReportLevel;
  templateKey?: string;
  updatedAt?: string;
};

export type ReportCreateRequest = {
  name: string;
  description?: string | null;
  definition: ReportDefinition;
};

/** Partial: only what is sent changes. An editor may change the definition; name and description are the owner's. */
export type ReportUpdateRequest = {
  name?: string | null;
  description?: string | null;
  definition?: ReportDefinition | null;
  /** The version the change was made on; a save over somebody else's is refused. */
  version?: string;
};

/** Overrides on a saved report's run — another date or range, a table's page — without changing what is saved. */
export type ReportRunRequest = {
  time?: ReportTime | null;
  cursor?: string | null;
};

/** An unsaved definition run — the builder, a template tried before applying, the assistant. */
export type ReportRunUnsavedRequest = {
  definition: ReportDefinition;
  cursor?: string | null;
};

/** A cell's people: the definition (saved or not) and the group's key, as the result gave it. */
export type ReportDrilldownRequest = {
  reportId?: string | null;
  definition?: ReportDefinition | null;
  key: (string | number | boolean | null)[];
  /** The measure whose number was opened: the leavers of a group are not its hires. */
  measure?: string | null;
};

/**
 * The people behind a group, and — when the group can be said as the People table's filters — those
 * filters, so the table opens on a live segment rather than a frozen list.
 */
export type ReportDrilldownDTO = {
  userIds: string[];
  total: number;
  filters?: FilterDTO[];
  includeInactive?: boolean;
};

export type ReportFieldType = "TEXT" | "NUMBER" | "DATE" | "MONEY" | "BOOLEAN" | "REF" | "OPTION" | "ENUM" | "OBJECT";

export type ReportRefKind = "DEPARTMENT" | "TEAM" | "OFFICE" | "LEGAL_ENTITY" | "JOB" | "JOB_FAMILY" | "LEVEL" | "PERSON";

export type ReportFieldOption = {
  value: string;
  label: string;
};

/** One field of the catalogue, as this reader may use it. */
export type ReportFieldDTO = {
  id: string;
  label: string;
  type: ReportFieldType;
  multi: boolean;
  ref?: ReportRefKind;
  group?: string;
  groupable: boolean;
  measurable: boolean;
  historic: boolean;
  sensitive: boolean;
  /** COMPANY, or PARTIAL — a field seen on some people narrows the report. */
  reach?: "COMPANY" | "PARTIAL";
  historyFrom?: string;
  options?: ReportFieldOption[];
  buckets?: string[];
  /** It tells about somebody's illness. */
  health?: boolean;
};

export type ReportMeasureInput = "NONE" | "NUMERIC" | "NUMERIC_OR_DATE";

/** STOCK is true on a date (headcount); FLOW happens in a range (hires). */
export type ReportMeasureKind = "STOCK" | "FLOW";

export type ReportMeasureDTO = {
  id: string;
  label: string;
  input: ReportMeasureInput;
  kind: ReportMeasureKind;
  percent: boolean;
  /** It tells about somebody's illness. */
  health?: boolean;
};

/** `GET /reports/datasets` — a dataset's fields and measures, as this reader may use them. */
export type ReportDatasetDTO = {
  dataset: ReportDataset;
  fields: ReportFieldDTO[];
  measures: ReportMeasureDTO[];
};

/**
 * The body of both exports. `definition` only for an unsaved one; `format` is set by the route from the
 * query string, as for every other export.
 */
export type ReportExportRequest = {
  definition?: ReportDefinition | null;
  time?: ReportTime | null;
  format: ExportFormat;
};

export type ReadyReportCategory = "PEOPLE" | "HIRING" | "LEAVING" | "TIME_OFF" | "ATTENDANCE" | "LIFECYCLE" | "PAY";

export type ReadyReportChart = "LINE" | "BAR" | "COLUMN" | "DONUT" | "TABLE" | "NUMBER" | "TWO_SIDED_BAR" | "HEATMAP";

/**
 * `GET /reports/templates` — a ready report made concrete for this company: its definition with this company's
 * fields, ready for `POST /reports/run`. Sharing or publishing one goes through a saved copy,
 * `POST /reports/templates/{key}/copy`.
 */
export type ReportTemplateDTO = {
  /** Stable: pins and Home keep it. */
  key: string;
  version: number;
  ref: string;
  /** The designers' code, P1 … $6. */
  code: string;
  category: ReadyReportCategory;
  /** Its place in its category, from 1. */
  order: number;
  /** One of the first four of its category: they stand on Overview. */
  overview: boolean;
  chart: ReadyReportChart;
  /** False: the engine cannot count it; the page does not list it. */
  available: boolean;
  title: string;
  summary: string;
  name: string;
  description?: string | null;
  /** Null when not available. */
  definition?: ReportDefinition | null;
  /** The template's fields this company does not have. */
  dropped?: string[] | null;
  /** This company has not entered what the report needs: the "no data yet" card, never zeros. */
  noData: boolean;
  /** Where that data is entered (`PROFILES`, `OFFICES`, `TIME_OFF_POLICIES` …); null when it fills by itself. */
  fillAt?: string | null;
};

export type ReportOverviewNumber =
  | "HEADCOUNT"
  | "HIRES_AND_LEAVERS"
  | "TURNOVER"
  | "ABSENCE_RATE"
  | "PEOPLE_AWAY_TODAY"
  | "AVERAGE_TENURE";

/**
 * One number on Overview. `unavailable` says why it has no values: `NO_ACCESS` when the reader may not count it,
 * `NOT_COUNTED` when counting it failed this time.
 */
export type ReportOverviewFigure = {
  id: ReportOverviewNumber;
  /** By measure key: `headcount`; `hires` and `leavers`; `turnover_rate`; `absence_rate`; `people_away`; `avg_tenure`. */
  values?: Record<string, unknown> | null;
  from?: string | null;
  to?: string | null;
  unavailable?: "NO_ACCESS" | "NOT_COUNTED" | null;
  /** The same measures on the same date a year earlier; null where history does not reach or a rate had no base. */
  previous?: Record<string, unknown> | null;
  /** The ready report (`report.<slug>`) the number opens; null when there is none the reader can open. */
  report?: string | null;
};

/** `GET /reports/overview` — the reader's four numbers, counted once a day. */
export type ReportOverviewDTO = {
  choice: ReportOverviewNumber[];
  offered: ReportOverviewNumber[];
  numbers: ReportOverviewFigure[];
  countedOn: string;
};

/** `PATCH /reports/overview` — four different numbers, in order. */
export type ReportOverviewChoiceRequest = {
  choice: ReportOverviewNumber[];
};
