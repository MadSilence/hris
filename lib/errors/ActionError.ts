import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import type { ActionResult } from "@/lib/errors/withActionError";

/**
 * A refused server action as a thrown error. The text is already the dictionary's; the code, the request id and the
 * field errors travel with it, so a caller can branch, point at an input and quote the id.
 */
export class ActionError extends Error {
  readonly code?: string;
  readonly requestId?: string;
  readonly fieldErrors?: Record<string, string>;
  readonly unexpected?: true;

  constructor(result: Pick<ActionResult, "errorMessage" | "code" | "requestId" | "fieldErrors" | "unexpected">) {
    super(result.errorMessage || fallbackErrorMessage());
    this.name = "ActionError";
    this.code = result.code;
    this.requestId = result.requestId;
    this.fieldErrors = result.fieldErrors;
    this.unexpected = result.unexpected;
  }
}
