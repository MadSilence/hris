import { ActionStatus } from "@/components/models/ActionStatus";
import { ActionError } from "@/lib/errors/ActionError";
import type { ActionResult } from "@/lib/errors/withActionError";

/** An ERROR envelope becomes a rejected promise — what react-query needs. */
export const unwrapAction = <T,>(result: ActionResult<T>): T => {
  if (result.status === ActionStatus.ERROR) throw new ActionError(result);
  return result.data as T;
};
