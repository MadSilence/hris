const SAVED_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A saved report has a UUID; anything else is a ready report's key. */
export const isSavedReportKey = (id: string): boolean => SAVED_ID.test(id);
