import type { HomeHeaderStyle, HomeWidgetPlacement } from "@/models/home";

/** One person's own preferences. Mirrors `UserSettingsDTO` on the backend. */
export type UserSettingsDTO = {
  /** null means "follow the company", which is a choice and not an absence. */
  timeZone: string | null;
  /** Which zone that currently is, so a screen can name it without a second call. */
  companyTimeZone: string;
  /** The person's own language; null means "follow the company". */
  language: string | null;
  /** The company's language, beside it so one read resolves the locale. */
  companyLanguage: string;
  welcomeCompletedAt: string | null;
  /** "Delegate my approvals while I'm on leave" — on unless switched off. */
  delegateApprovalsOnLeave: boolean;
  /** How this person arranged their home, in their order; empty is the default arrangement. */
  homeLayout: HomeWidgetPlacement[];
  /** Home's header: the accent band or plain white — the person's own choice, else `homeHeaderDefault`. */
  homeHeader: HomeHeaderStyle;
  /** The company's default for it, from Appearance's background. */
  homeHeaderDefault?: HomeHeaderStyle;
  /** The cards of Home's deck this person skipped, the last skipped last. */
  homeSkipped: string[];
  /** Whether Home shows this person's birthday (day and month, never the year); on unless switched off. */
  showBirthdayOnHome: boolean;
  /** The hour (0-23, own time zone) of the daily email digest; 8 unless chosen. */
  digestHour: number;
  /** The columns this person hid, per table — `{ "documents": ["size"] }`. */
  hiddenColumns?: Record<string, string[]>;
  /** The page hints this person closed, by id — on every device. Changed one id at a time, never through the update. */
  dismissedHints: string[];
  /** Reports pinned on Reports' Overview, in order: ready reports' keys or saved reports' ids. */
  reportPins?: string[];
  /** The four numbers on Reports' Overview, in order — the default four unless chosen. */
  reportNumbers?: string[];
  /**
   * Whether this person's hours are counted: Attendance on in the company, a work schedule of their own, and not
   * switched off for them. Read only.
   */
  attendanceTracked?: boolean;
  /** Whether Attendance is on in the company at all. Read only. */
  attendanceOn?: boolean;
};

export type UpdateUserSettingsRequest = {
  timeZone?: string | null;
  /** null on `timeZone` means "leave it alone"; this is how "follow the company" is said. */
  clearTimeZone?: boolean;
  language?: string | null;
  delegateApprovalsOnLeave?: boolean;
  /** The whole arrangement of home; an empty list goes back to the default. */
  homeLayout?: HomeWidgetPlacement[];
  /** The person's own header; `DEFAULT` forgets it, and Home follows the company again. */
  homeHeader?: HomeHeaderStyle | "DEFAULT";
  /** The deck's whole skip order; an empty list forgets every skip. */
  homeSkipped?: string[];
  showBirthdayOnHome?: boolean;
  digestHour?: number;
  /** Merged by table: the tables named are replaced, the rest kept. */
  hiddenColumns?: Record<string, string[]>;
  /** The whole list of pins, in order, at most 24; an empty list unpins everything. */
  reportPins?: string[];
  /** Four different numbers, in order; an empty list goes back to the default. */
  reportNumbers?: string[];
};
