import type { ReportDefinition } from "./ReportDefinition";

/** Mirrors `ReportDriversService` on the backend: a measure's change broken down by every dimension the caller may use. */

/** Exactly one of `reportId` and `definition`; `from` must be before `to`. */
export type ReportDriversRequest = {
  reportId?: string | null;
  definition?: ReportDefinition | null;
  /** The measure's key or id; the definition's first measure when absent. */
  measure?: string | null;
  from: string;
  to: string;
};

/** One group's part in the change. */
export type ReportContributionDTO = {
  value: string | number | boolean | null;
  label: string | null;
  /** Of a money measure: a group paid in two currencies is two parts. */
  currency?: string | null;
  /** Null where the group has no figure on that date. */
  before: number | null;
  after: number | null;
  delta: number | null;
};

/** A money measure's change in one currency: amounts are never added across them. */
export type ReportCurrencyChangeDTO = { currency: string; before: number | null; after: number | null; delta: number | null };

export type ReportDriverDTO = {
  field: string;
  label: string;
  top: ReportContributionDTO[];
};

/**
 * `before`: the measure over everyone at the start, or — when it counts what happens over a period — over the range
 * of the same length just before; `after`: the same at the end, or over the range. A money measure has neither and
 * says its change in `byCurrency`.
 */
export type ReportDriversDTO = {
  measure: string;
  label: string;
  from: string;
  to: string;
  previousFrom: string | null;
  before: number | null;
  after: number | null;
  delta: number | null;
  byCurrency?: ReportCurrencyChangeDTO[] | null;
  drivers: ReportDriverDTO[];
};
