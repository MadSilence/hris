"use client";

import { useMessages, useTranslations } from "next-intl";
import { dateToISO, useShortDates, useTimeFormatter } from "@/lib/date";
import { useOptionalCompanyData } from "@/components/providers/CompanyDataProvider/companyDataContext";
import type { AutomationRun, AutomationRunStatus } from "@/models/automations";
import type { Messages } from "@/i18n/messages";
import { useBrokenWords } from "../brokenWords";

type ReasonCode = keyof Messages["automations"]["reason"];

/**
 * A reason as the backend stores it: a code, optionally followed by `: detail` — `NO_APPROVER: nobody to approve this
 * for Anna`. The code picks the sentence; the detail is the backend's own English, written for whoever debugs it.
 */
export const parseReason = (reason: string | null | undefined): { code: string; detail: string | null } | null => {
  if (!reason || !reason.trim()) return null;
  const at = reason.indexOf(":");
  if (at < 0) return { code: reason.trim(), detail: null };
  const detail = reason.slice(at + 1).trim();
  return { code: reason.slice(0, at).trim(), detail: detail || null };
};

/**
 * A moment from the backend: a `LocalDateTime` is a UTC wall clock with no zone suffix, which `new Date` would read as
 * local time — the same reading as `models/automations/moment.ts`.
 */
export const toInstant = (value: string | null | undefined): Date | null => {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(`${value}T00:00:00`);
  const hasZone = /[zZ]|[+-]\d{2}:?\d{2}$/.test(value);
  const date = new Date(hasZone ? value : `${value}Z`);
  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * The calendar day of a moment in a zone, as `YYYY-MM-DD`; in the browser's zone without one. A zone the browser does
 * not know reads as the browser's too.
 */
export const dayIn = (date: Date, timeZone: string | null | undefined): string => {
  if (!timeZone) return dateToISO(date);
  try {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
    const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
    return `${part("year")}-${part("month")}-${part("day")}`;
  } catch {
    return dateToISO(date);
  }
};

const knownZone = (timeZone: string | null | undefined): string | undefined => {
  if (!timeZone) return undefined;
  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return timeZone;
  } catch {
    return undefined;
  }
};

const str = (value: unknown): string | null => (typeof value === "string" && value.trim() ? value : null);
const num = (value: unknown): number | null => {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) ? n : null;
};

/** The day a run row shows under its status: the next date of one still to come, else when it finished or began. */
export const runDay = (run: AutomationRun): string | null =>
  run.status === "SCHEDULED" && run.nextDate ? run.nextDate : run.finishedAt ?? run.createdAt;

const USER_STATUSES = { PROSPECTIVE: "prospective", ACTIVE: "active", ARCHIVED: "archived" } as const;
const DATE_FIELDS = new Set(["hireDate", "probationEnd", "contractEnd"]);

/**
 * A field-change run's second line: "Last name: Novak" — the field by its name, the value as a reader says
 * it (the backend names a reference); null for any other run.
 */
export const useFieldChangeLine = () => {
  const tr = useTranslations("automationsRuns");
  const tc = useTranslations("common");
  const fieldNames = useMessages().automations.changeableField as Record<string, string>;
  const dates = useShortDates();
  return (run: Pick<AutomationRun, "about">): string | null => {
    const a = run.about ?? {};
    const field = str(a.field);
    if (!field) return null;
    const label = fieldNames[field] ?? str(a.fieldName) ?? field;
    const raw = str(a.value);
    let value = raw;
    if (raw && DATE_FIELDS.has(field)) {
      const date = toInstant(raw);
      value = date ? dates.date(date) : raw;
    } else if (raw && field === "status" && raw in USER_STATUSES) {
      value = tc(`userStatus.${USER_STATUSES[raw as keyof typeof USER_STATUSES]}`);
    }
    return value ? tr("row.fieldChanged", { field: label, value }) : tr("row.fieldCleared", { field: label });
  };
};

/** The words of runs, shared by Run history, the run window, Activity and the profile. */
export const useRunWords = () => {
  const t = useTranslations("automations");
  const tr = useTranslations("automationsRuns");
  const reasons = useMessages().automations.reason as Record<string, string>;
  const dates = useShortDates();
  const formatTime = useTimeFormatter();
  const fieldChange = useFieldChangeLine();
  const brokenWords = useBrokenWords();
  // The company's zone, the one the lists count days in; outside the app shell, the browser's.
  const zone = knownZone(useOptionalCompanyData()?.company?.timeZone);

  /** In the company's clock — 12-hour for a company in the US on an English page, 24-hour otherwise. */
  const time = (value: string | Date | null | undefined, withZone = false): string => {
    const date = value instanceof Date ? value : toInstant(value);
    if (!date) return "";
    return formatTime(date, { withZone, timeZone: zone });
  };

  /** A day for a moment or a calendar date: a moment's day is the company's; a calendar date stays as it is. */
  const date = (value: string | null | undefined): string => {
    if (!value) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return dates.date(value);
    const instant = toInstant(value);
    return instant ? dates.date(dayIn(instant, zone)) : "";
  };

  const relative = (date: Date): "today" | "yesterday" | null => {
    const now = new Date();
    const iso = dayIn(date, zone);
    const today = dayIn(now, zone);
    if (iso === today) return "today";
    const yesterday = new Date(`${today}T12:00:00Z`);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    if (iso === yesterday.toISOString().slice(0, 10)) return "yesterday";
    return null;
  };

  const day = (value: string | null | undefined): string => {
    const date = toInstant(value);
    if (!date) return "";
    const near = relative(date);
    if (near === "today") return tr("row.today");
    if (near === "yesterday") return tr("row.yesterday");
    return dates.date(dayIn(date, zone));
  };

  const moment = (value: string | null | undefined, withZone = false): string => {
    const date = toInstant(value);
    if (!date) return "";
    const at = time(date, withZone);
    const near = relative(date);
    if (near === "today") return tr("row.todayAt", { time: at });
    if (near === "yesterday") return tr("row.yesterdayAt", { time: at });
    return tr("row.dateAt", { date: dates.date(dayIn(date, zone)), time: at });
  };

  /** "Today, 14:20" for today and yesterday, the bare day before that: "28 Oct". */
  const recent = (value: string | null | undefined): string => {
    const date = toInstant(value);
    if (!date) return "";
    return relative(date) ? moment(value) : dates.date(dayIn(date, zone));
  };

  const status = (s: AutomationRunStatus): string => t(`runStatus.${s}`);

  const about = (run: AutomationRun): string => {
    const a = run.about ?? {};
    const kind = str(a.kind);
    if (kind === "TIME_OFF") {
      const type = str(a.leaveType) ?? tr("row.timeOff");
      const start = str(a.start);
      if (start) return tr("row.timeOffDates", { type, dates: dates.range(start, str(a.end)) });
      const days = num(a.days);
      return days != null ? tr("row.timeOffDays", { type, count: days }) : type;
    }
    if (kind === "PROCESS") return str(a.name) ?? str(a.processType) ?? "";
    const changed = fieldChange(run);
    if (changed) return changed;
    const anchor = str(a.anchorDate);
    // A holiday run reads as the holiday and its day: "Christmas Day · 25 Dec".
    const holiday = str(a.holiday);
    if (holiday && anchor) return tr("row.triggerOn", { trigger: holiday, date: dates.date(anchor) });
    // The trigger and its date, as the Activity list says ("Probation ends · 25 Nov"); "Counted from 7 Nov"
    // read as if a step were meant.
    if (anchor) return tr("row.triggerOn", { trigger: t(`trigger.${run.triggerType === "EVENT" ? "TIME_OFF_REQUESTED" : run.triggerType}`), date: dates.date(anchor) });
    const fired = str(a.date);
    if (fired) return tr("row.firedOn", { date: dates.date(fired) });
    return t(`trigger.${run.triggerType === "EVENT" ? "TIME_OFF_REQUESTED" : run.triggerType}`);
  };

  const title = (run: AutomationRun): string => {
    const name = run.person?.name ?? tr("row.unknownPerson");
    const a = run.about ?? {};
    const what = str(a.kind) === "TIME_OFF" ? str(a.leaveType) ?? tr("row.timeOff") : about(run);
    return what ? tr("row.title", { name, what }) : name;
  };

  const late = (run: Pick<AutomationRun, "ranLate" | "daysLate">): string | null => {
    if (run.daysLate > 0) return tr("row.late", { count: run.daysLate });
    return run.ranLate ? tr("row.lateNoDays") : null;
  };

  const reason = (value: string | null | undefined): string | null => {
    const outer = parseReason(value);
    if (!outer) return null;
    // A break of the flow itself carries its own code inside: the owner's trouble, or what is gone.
    const inner = outer.code === "STRUCTURAL" ? parseReason(outer.detail) : null;
    if (outer.code === "STRUCTURAL" && !(inner && inner.code in reasons)) {
      return t("reason.STRUCTURAL", { what: brokenWords(inner?.code) });
    }
    const parsed = inner ?? outer;
    const code = (parsed.code in reasons ? parsed.code : "UNKNOWN") as Exclude<ReasonCode, "STRUCTURAL">;
    return t(`reason.${code}`);
  };

  return { status, about, title, late, reason, day, date, moment, recent, time };
};

export type RunWords = ReturnType<typeof useRunWords>;
