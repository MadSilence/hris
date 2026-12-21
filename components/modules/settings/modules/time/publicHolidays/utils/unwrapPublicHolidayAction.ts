import { ActionStatus } from "@/components/models/ActionStatus";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import type { ActionResult } from "@/lib/errors/withActionError";

/** A refused action, still carrying the server's code and the fields it refused, so a caller can branch and point. */
export class PublicHolidayActionError extends Error {
  code?: string;
  fieldErrors?: Record<string, string>;
  requestId?: string;

  constructor(result: ActionResult<unknown>) {
    super(result.errorMessage || fallbackErrorMessage());
    this.code = result.code;
    this.fieldErrors = result.fieldErrors;
    this.requestId = result.requestId;
  }
}

/**
 * An ERROR envelope becomes a rejected mutation. The text is already the catalogue's; an envelope without one
 * gets the catalogue's generic sentence, never words of our own.
 */
export const unwrapPublicHolidayAction = <T,>(result: ActionResult<T>): T => {
  if (result.status === ActionStatus.ERROR) throw new PublicHolidayActionError(result);
  return result.data as T;
};
