import { ActionStatus } from "@/components/models/ActionStatus";
import { errorCodes } from "@/lib/errors/codes";
import { isUnreachable, messageForError } from "@/lib/errors/errorMessages";
import { isSentToLogin } from "@/lib/errors/sentToLogin";
import type { ActionResult } from "@/lib/errors/withActionError";

/**
 * A server action's answer, whatever happened to the request. The action catches what fails on the server; a request
 * that never arrives rejects in the browser, and here it becomes the answer an unreachable backend gives. A session
 * that ended stays a rejection: it is what takes the page to the login.
 */
export const answered = async <R extends ActionResult<unknown>>(call: Promise<R>): Promise<R> => {
  try {
    return await call;
  } catch (error) {
    if (isSentToLogin(error)) throw error;
    // Every shape an action answers with is this one plus optional fields.
    const failure: ActionResult<unknown> = {
      status: ActionStatus.ERROR,
      errorMessage: messageForError(error),
      ...(isUnreachable(error) && { code: errorCodes.web.BACKEND_UNAVAILABLE }),
      unexpected: true,
    };
    return failure as R;
  }
};

/** Whether the answer says the server was not reached, so the same request may well go through a little later. */
export const isNotReached = (answer: Pick<ActionResult, "code">): boolean => answer.code === errorCodes.web.BACKEND_UNAVAILABLE;
