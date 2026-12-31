import { MAX_FILE_MB, megabytes } from "@/config/uploadCeiling";
import { errorCodes } from "@/lib/errors/codes";
import { messageForCode } from "@/lib/errors/errorMessages";

export const MAX_SENT_FILE_BYTES = megabytes(MAX_FILE_MB);

/**
 * Why a file cannot go through a server action, or null. A body over the server's limit is cut before the action
 * runs, so the call rejects without a reason: the size has to be said before sending.
 */
export const tooLargeToSend = (file: File): string | null =>
  file.size > MAX_SENT_FILE_BYTES ? messageForCode(errorCodes.common.UPLOAD_TOO_LARGE) : null;
