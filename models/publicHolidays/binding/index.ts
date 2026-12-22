/**
 * Who gets which holiday calendar: a calendar bound to an
 * office or the company default reaches everybody who works there through a live rule of
 * the automation engine. Mirrors `HolidayCalendarBindingDTOs` and `AutomationDTOs.BindingRef` in Java.
 */
/** Also the precedence: the office over the company default. */
export type HolidayCalendarBindingKind = "OFFICE" | "COMPANY_DEFAULT";

/** "Office Berlin → Germany 2026". */
export type HolidayCalendarBindingRef = {
  kind: HolidayCalendarBindingKind;
  /** The office; null for the company default. */
  refId: string | null;
  name: string | null;
  calendarId: string | null;
  calendarName: string | null;
};

/** The Holiday Calendar field as it stands. */
export type HolidayCalendarBinding = {
  kind: HolidayCalendarBindingKind;
  refId: string | null;
  refName: string | null;
  /** Null when nothing is bound. */
  calendarId: string | null;
  calendarName: string | null;
  /** The binding's live rule — its run log is the field's history. */
  ruleId: string | null;
  ruleName: string | null;
  ruleStatus: "DISABLED" | "ENABLED" | "PAUSED" | "ARCHIVED" | null;
  /** How many people inherit their calendar from this binding now. */
  inheriting: number;
};
