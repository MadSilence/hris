import { displayLocale } from "@/lib/date";

/** The order names stand in on this page: its own alphabet, whatever the browser speaks. */
export const compareNames = (a: string, b: string): number => a.localeCompare(b, displayLocale());
