import { errorCodes } from "@/lib/errors/codes";
import { messageForCode } from "@/lib/errors/errorMessages";

/** The most any upload takes. The form around the file has one more megabyte before the server cuts the body. */
export const MAX_SENT_FILE_BYTES = 25 * 1024 * 1024;

/**
 * Why a file cannot go through a server action, or null. A body over the server's limit is cut before the action
 * runs, so the call rejects without a reason: the size has to be said before sending.
 */
export const tooLargeToSend = (file: File): string | null =>
  file.size > MAX_SENT_FILE_BYTES ? messageForCode(errorCodes.common.UPLOAD_TOO_LARGE) : null;
