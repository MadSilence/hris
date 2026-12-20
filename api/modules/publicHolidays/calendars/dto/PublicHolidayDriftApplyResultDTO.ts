/** One change Apply did not write, and why: `EDITED_SINCE`, `ALREADY_PRESENT` or `OVERLAPS:<day name>`. */
export type PublicHolidayDriftSkipped = {
  name: string | null;
  reason: string;
};

/**
 * What applying a provider's holiday changes did — `POST /public-holiday-drifts/{id}/apply`.
 * `releasedRequests` counts leave the new holidays price at nothing: canceled, its days given back.
 */
export type PublicHolidayDriftApplyResult = {
  driftId: string;
  calendarId: string;
  year: number;
  applied: number;
  skipped: PublicHolidayDriftSkipped[];
  recalculatedRequests: number;
  releasedRequests: number;
};
