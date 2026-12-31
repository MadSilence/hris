import { isUuid } from "@/lib/isUuid";

/** A saved report has a UUID; anything else is a ready report's key. */
export const isSavedReportKey = (id: string): boolean => isUuid(id);
