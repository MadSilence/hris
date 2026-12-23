import type { HolidayActionError } from "@/components/modules/publicHolidays/data";

const NAME_TAKEN = "PHC00003";

/** A refused calendar: what belongs under the name, and what stands above the buttons. */
export const readNameRefusal = (error: Error | null, taken: string): { name: string | null; form: string | null } => {
  if (!error) return { name: null, form: null };
  const { code, fieldErrors, message } = error as HolidayActionError;
  if (code === NAME_TAKEN) return { name: taken, form: null };
  return fieldErrors?.name ? { name: fieldErrors.name, form: null } : { name: null, form: message };
};
