import { ForbiddenError } from "@/components/clients/exceptions";

/**
 * Whether a failed read takes the place of the rows. A re-read that fails leaves what was read before on screen; a
 * refusal does not, since what is there is no longer the reader's to see.
 */
export const hidesRows = (read: { isError: boolean; error: unknown; data: unknown }): boolean =>
  read.isError && (read.data === undefined || read.error instanceof ForbiddenError);
