import { ActionStatus } from "@/components/models/ActionStatus";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import type { ActionResult } from "@/lib/errors/withActionError";

/**
 * An ERROR envelope becomes a rejected promise — what react-query needs. The text is already the dictionary's; the code,
 * the request id and the field errors travel with it, so a dialog can still say which field and quote the id.
 */
export const unwrapAction = <T,>(result: ActionResult<T>): T => {
  if (result.status === ActionStatus.ERROR) {
    throw Object.assign(new Error(result.errorMessage ?? fallbackErrorMessage()), {
      code: result.code,
      requestId: result.requestId,
      fieldErrors: result.fieldErrors,
    });
  }
  return result.data as T;
};
