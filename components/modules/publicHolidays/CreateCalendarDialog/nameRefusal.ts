import { errorCodes } from "@/lib/errors/codes";
import { ActionError } from "@/lib/errors/ActionError";


/** A refused calendar: what belongs under the name, and what stands above the buttons. */
export const readNameRefusal = (error: Error | null, taken: string): { name: string | null; form: string | null } => {
  if (!error) return { name: null, form: null };
  const { code, fieldErrors, message } = error as ActionError;
  if (code === errorCodes.publicHolidayCalendar.PUBLIC_HOLIDAY_CALENDAR_ALREADY_EXISTS) return { name: taken, form: null };
  return fieldErrors?.name ? { name: fieldErrors.name, form: null } : { name: null, form: message };
};
