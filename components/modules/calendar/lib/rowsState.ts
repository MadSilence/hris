import { ForbiddenError } from "@/components/clients/exceptions";

export type Read = { isError: boolean; error: unknown; data?: unknown };

/**
 * Whether a failed read takes the place of the rows. A re-read that fails leaves what was read before on screen; a
 * refusal does not, since what is there is no longer the reader's to see.
 */
const hidesRows = (read: Read): boolean =>
  read.isError && (read.data === undefined || read.error instanceof ForbiddenError);

/** The read to report and to try again: the first of them that takes the place of the rows. */
export const firstLost = <R extends Read>(reads: R[]): R | undefined => reads.find(hidesRows);

/** What stands where the rows would: a failure before the wait for a first answer, and neither once the rows are there. */
export const rowsState = <R extends Read>(reads: R[], loading: boolean): { lost: R | undefined; waiting: boolean } => {
  const lost = firstLost(reads);
  return { lost, waiting: !lost && loading };
};
