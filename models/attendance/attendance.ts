/**
 * Attendance as the backend sends it. Durations are **minutes**; money is priced at the hourly salary in force on each
 * day, absent for a reader who may not see it — and never on the screens, which draw no money.
 */

import type { FilterDTO } from "@/models/user/fields";

/** One logged span of work on one day. */
export type AttendanceEntry = {
  id: string;
  userId: string;
  workDate: string;
  startTime: string;
  endTime: string;
  minutes: number;
  description: string | null;
  /**
   * Who wrote it — the person, or whoever logged it for them ("Logged by {full name}" when it is not the person).
   * Null when no writer was recorded; `fullName` null when the writer is gone.
   */
  loggedBy?: { id: string; fullName: string | null } | null;
  /** Sent back by an edit, a delete and a replace: a span somebody changed since is refused. */
  version: number;
};

/** A person's period in five numbers — a row of the overview, the head of the person page. */
export type AttendanceTotals = {
  expectedDays: number;
  loggedDays: number;
  expectedMinutes: number;
  loggedMinutes: number;
  overtimeMinutes: number;
  /** Past working days with no hours — counted only for a tracked person. */
  missingDays?: number;
  /** Whether the person's hours are tracked: a work schedule of their own is in force in the period. */
  tracked?: boolean;
};

export type AttendanceLogDay = {
  date: string;
  /** Inside the person's employment — hire date to termination date. */
  employed: boolean;
  /** Employed, their week works this weekday, and it is not their public holiday. */
  workingDay: boolean;
  /** How long the day is expected to be. Zero on a day off, a holiday, leave or outside employment. */
  normMinutes: number;
  /** A working day, not on leave, not after the period's `expectedUntil`. */
  expected: boolean;
  holiday: string | null;
  onLeave: boolean;
  /** Expected, nothing logged, and already past. */
  missing: boolean;
  loggedMinutes: number;
  overtimeMinutes: number;
  entries: AttendanceEntry[];
  /** On leave: whether the leave is paid; null when not on leave (a pay period takes an unpaid day off). */
  paidLeave?: boolean | null;
  /** A tracked person's day: a schedule of their own is in force on it. */
  tracked?: boolean;
  /** The leave's type, as the band says it; null when not on leave or when the reader may not see a private type. */
  leaveName?: string | null;
};

export type AttendanceLog = {
  userId: string;
  /** Name and photo only — email and status are left out of this read. */
  person: AttendancePerson;
  from: string;
  to: string;
  expectedUntil: string;
  /** The company's today — not the browser's. */
  today: string;
  totals: AttendanceTotals;
  days: AttendanceLogDay[];
  /** When the company's working day starts, in minutes after midnight — the presets on Log hours start here. */
  workdayStartMinutes?: number;
};

/** What the caller may do on one person's attendance — the server's answer, not a guess. */
export type AttendanceCapabilities = {
  canView: boolean;
  /**
   * Log, amend and remove here: your own time with EDIT, somebody else's with `PEOPLE.ATTENDANCE_FOR_OTHERS` EDIT over
   * them.
   */
  canLog: boolean;
  /** The company overview, the person pages and the export. */
  canManage: boolean;
  canViewSchedule: boolean;
  canEditSchedule: boolean;
};

/** One From – To of a day; a break is the gap between two. */
export type AttendancePiece = { startTime: string; endTime: string; description?: string | null };

/**
 * Every piece on every date, written or refused as a whole. With `pieces` the single span is ignored; a piece's own
 * description wins over the shared one.
 */
export type AttendanceEntryWriteRequest = {
  dates: string[];
  startTime?: string | null;
  endTime?: string | null;
  description?: string | null;
  pieces?: AttendancePiece[] | null;
};

export type AttendanceEntryUpdateRequest = {
  startTime: string;
  endTime: string;
  description?: string | null;
  version?: number;
};

export type AttendancePerson = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  /** What the person goes by in place of the first name; the name shown is `displayName`. */
  preferredName?: string | null;
  /** Null when the reader may not see emails. */
  email: string | null;
  avatarUrl: string | null;
  status: string | null;
};

/** A row of the grid: the person, their numbers, every day of the period without its spans. No money. */
export type AttendanceReportRow = {
  person: AttendancePerson;
  totals: AttendanceTotals;
  days?: AttendanceLogDay[];
  /** Somebody reminded them today — once a day at most. */
  remindedToday?: boolean;
  /** Their live teams, for grouping; someone in two is under each. */
  teams?: { id: string; name: string }[];
  /** Their live department, for grouping; null when they have none or the reader may not read the field. */
  department?: { id: string; name: string } | null;
  /** The group the row stands under when the grid is grouped; `id` null for those in none, `people` for the whole report. */
  group?: { id: string | null; name: string | null; people: number } | null;
};

export type AttendanceReportPage = {
  items: AttendanceReportRow[];
  nextCursor: string | null;
  /** How many people the whole report covers — on the first page only. */
  total: number | null;
  /** How many of them have a missing day — the Missing hours tab's count, on the first page only. */
  missingTotal?: number | null;
};

/** The company's pay period holding a date, with where its neighbours start. */
export type AttendancePayPeriod = {
  from: string;
  to: string;
  previousFrom: string;
  nextFrom: string;
  /** The company's today. */
  today: string;
  /** The last day of the latest closed period: a schedule dated into it changes nothing that was paid. Null with none. */
  closedUntil: string | null;
  /** The company's week and its working day — what a first schedule starts from. */
  workingDays: string[];
  dailyNormMinutes: number;
};

/** Remind one person (`userIds` of one) or everyone the question finds with a missing day. */
export type AttendanceRemindRequest = AttendancePeriod & {
  q?: string | null;
  filters?: FilterDTO[] | null;
  userIds?: string[] | null;
};

/** Home's My time: the reader's own week. */
export type AttendanceMyWeek = {
  tracked: boolean;
  from: string;
  to: string;
  loggedMinutes: number;
  /** The whole week's norm. */
  expectedMinutes: number;
  /** Past and today's working days with no hours, oldest first. */
  missingDays: string[];
  today: string;
};

/** A saved lens on the Attendance page: its tab, filters and search — never a period. */
export type AttendanceViewPayload = {
  tab?: "hours" | "missing";
  q?: string;
  filters?: FilterDTO[];
  group?: "none" | "team" | "department";
};

export type AttendanceView = {
  id: string;
  name: string;
  payload: AttendanceViewPayload;
  position: number;
  createdAt: string;
  updatedAt: string;
};

/** The period the overview, the person page and the export are asked about. */
export type AttendancePeriod = {
  from: string;
  to: string;
  /** The last day "expected" counts: today for the default month, absent for a picked period. */
  expectedUntil?: string | null;
};

export type AttendanceReportRequest = AttendancePeriod & {
  q?: string | null;
  filters?: FilterDTO[] | null;
  cursor?: string | null;
  limit?: number | null;
  /** Only the people with a missing day. */
  missingOnly?: boolean | null;
  /** The rows under their teams or departments, a page at a time; none for one list. */
  groupBy?: "TEAM" | "DEPARTMENT" | null;
};

export type AttendanceExportRequest = AttendancePeriod & {
  q?: string | null;
  filters?: FilterDTO[] | null;
};

/** One row of the export file: a logged piece of time. */
export type AttendanceExportRow = {
  name: string;
  team: string;
  date: string;
  from: string;
  to: string;
  minutes: number;
  /** The day's overtime, on its last piece only; null on the others and on a day without any. */
  overtimeMinutes: number | null;
  note: string | null;
};

/** The export window's preview: the file's first rows and its size. */
export type AttendanceExportPreview = {
  rows: AttendanceExportRow[];
  rowCount: number;
  peopleCount: number;
};

/** A person with a schedule of their own: the one in force, and the nearest one that has not started. */
export type PersonWorkSchedules = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  preferredName: string | null;
  avatarUrl: string | null;
  current: WorkSchedule | null;
  /** Null as well for a reader who may not change the person's schedule. */
  next: WorkSchedule | null;
  canEdit: boolean;
};

/** A person whose hours are not counted — Settings › Attendance. */
export type AttendanceNotLogging = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  preferredName: string | null;
  avatarUrl: string | null;
  /** Null for a reader who may not see jobs. */
  jobTitle: string | null;
  /** The reader may turn this person's Attendance back on. */
  canTurnOn: boolean;
};

/** Hours per weekday, in force from a date. Zero hours: not a working day. */
export type WorkSchedule = {
  id: string;
  userId: string;
  effectiveFrom: string;
  mondayHours: number;
  tuesdayHours: number;
  wednesdayHours: number;
  thursdayHours: number;
  fridayHours: number;
  saturdayHours: number;
  sundayHours: number;
  /** Not started yet by the company's today: it can still be changed or canceled. */
  upcoming: boolean;
};

export type WorkScheduleWriteRequest = Omit<WorkSchedule, "id" | "userId" | "upcoming">;

/** `labelKey` is a `common` catalogue key (`t(field.labelKey)` with `useTranslations("common")`). */
export const WEEKDAY_FIELDS = [
  { key: "mondayHours", labelKey: "weekdays.short.mon" },
  { key: "tuesdayHours", labelKey: "weekdays.short.tue" },
  { key: "wednesdayHours", labelKey: "weekdays.short.wed" },
  { key: "thursdayHours", labelKey: "weekdays.short.thu" },
  { key: "fridayHours", labelKey: "weekdays.short.fri" },
  { key: "saturdayHours", labelKey: "weekdays.short.sat" },
  { key: "sundayHours", labelKey: "weekdays.short.sun" },
] as const;

export type WeekdayHoursKey = (typeof WEEKDAY_FIELDS)[number]["key"];

/** `7:30` — hours and minutes, the one spelling of a duration in Attendance. */
export const formatMinutes = (minutes: number): string => {
  const whole = Math.max(0, Math.round(minutes));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};
