"use client";

import { errorCodes } from "@/lib/errors/codes";
import { useCallback, useEffect, useMemo, useRef, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { ErrorState } from "@/components/feedback/ErrorState";
import { messageForError } from "@/lib/errors/errorMessages";
import { ApiError, ForbiddenError } from "@/components/clients/exceptions";
import { showSuccess } from "@/lib/errors/errorToast";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useDisplayLocale, useShortDates, isoToDate, clockOfMinutes } from "@/lib/date";
import { formatMinutes, WEEKDAY_FIELDS, type AttendanceEntry, type AttendanceLogDay, type WorkSchedule } from "@/models/attendance";
import {
  useAmendAttendance,
  useAttendanceCapabilities,
  useAttendanceLog,
  useInvalidateAttendance,
  useLogAttendance,
  usePayPeriod,
  useWorkSchedules,
} from "@/components/modules/attendance/hooks";
import { minutesOfDay, withoutEntries, workingDaysIn } from "@/components/modules/attendance/lib";
import { CancelScheduleModal, ChangeScheduleDialog, scheduleAfter, scheduleInForce } from "@/components/modules/attendance/schedule";
import { AttendanceStrip } from "./AttendanceStrip";
import { LoggedDays } from "./LoggedDays";
import {
  AddTimeForm,
  CopyFace,
  DayFace,
  EditFace,
  LogFace,
  SummaryFace,
  hoursWords,
  runsOf,
  type FormRefusal,
  type LogNotice,
  type Preset,
} from "./AttendanceSideCard";
import { rangesMinutes, type TimeRange } from "./TimeRanges";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import { useProfileEditGuard } from "@/components/modules/organization/modules/profile/context/ProfileEditGuard";
import { ActionError } from "@/lib/errors/ActionError";

type AttendanceTranslator = ReturnType<typeof useTranslations<"attendance">>;

type Props = {
  userId: string;
  /** A day of the period to open on (`?day=`) — a pay period's "Open attendance", the page, the widget. */
  initialDay?: string;
  /** With `initialDay`: open the form on that day (`?log=1`) — a day with no hours clicked on the page, Log hours. */
  openLog?: boolean;
  /** The form asked for by the address was opened: the address stops asking, so a reload does not open it again. */
  onLogOpened?: () => void;
};

type Face =
  | { kind: "summary" }
  | { kind: "day"; date: string; adding: boolean }
  | { kind: "log" }
  | { kind: "copy"; source: string; targets: string[] }
  | { kind: "edit"; entry: AttendanceEntry };

/** The form's times and note as one value, for telling whether anything was typed. */
const typed = (ranges: TimeRange[], note: string) => JSON.stringify([ranges.map((r) => [r.from, r.to]), note.trim()]);

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/**
 * What the form says before time is logged beyond a day's norm: a day with no norm (weekend, holiday, leave, outside
 * employment) makes every minute overtime. Nothing is refused — the person is told.
 */
export const beyondNormNotice = (
  days: AttendanceLogDay[],
  minutes: number | null,
  t: AttendanceTranslator,
  locale?: string,
): LogNotice => {
  if (days.length === 0) return null;
  if (days.length === 1) {
    const [day] = days;
    const total = day.loggedMinutes + (minutes ?? 0);
    if (day.normMinutes === 0) {
      const weekday = new Intl.DateTimeFormat(locale, { weekday: "long" }).format(isoToDate(day.date));
      return {
        title: day.onLeave
          ? t("log.notice.leaveDay", { weekday: weekday.charAt(0).toLocaleUpperCase(locale) + weekday.slice(1) })
          : t("log.notice.offDay", { weekday: weekday.charAt(0).toLocaleUpperCase(locale) + weekday.slice(1) }),
        lines: total > 0 ? [t("log.notice.offDayLine", { time: formatMinutes(total) })] : [],
      };
    }
    if (minutes === null || total <= day.normMinutes) return null;
    return {
      title: t("log.notice.overDay", { over: formatMinutes(total - day.normMinutes), norm: formatMinutes(day.normMinutes) }),
      lines: [t("log.notice.overDayLine")],
    };
  }
  const withoutNorm = days.filter((day) => day.normMinutes === 0).length;
  const over = minutes === null
    ? 0
    : days.filter((day) => day.normMinutes > 0 && day.loggedMinutes + minutes > day.normMinutes).length;
  const lines = [
    ...(withoutNorm > 0 ? [t("log.notice.daysWithoutNorm", { count: withoutNorm })] : []),
    ...(over > 0 ? [t("log.notice.daysBeyondNorm", { count: over })] : []),
  ];
  return lines.length ? { lines } : null;
};

/**
 * Where a drag that began on a logged day starts its pick: the moment the pointer reaches another day — for a reader
 * who may log. Null while it has not moved off the day, so the release opens it.
 */
export const dragFromPress = (pressed: string | null, entered: string, canLog: boolean): string | null =>
  pressed !== null && entered !== pressed && canLog ? pressed : null;

/** A range picks its working days, and the day it ends on whatever that day is: it was pointed at. Each day once. */
export const pickedRange = (days: AttendanceLogDay[], from: string, to: string): string[] =>
  [...new Set([...workingDaysIn(days, from, to), to])].sort();

/** Kept days are not written and replaced ones lose their hours first, so only what the write leaves can go past a norm. */
export const daysTheLogWrites = (days: AttendanceLogDay[], replace: boolean): AttendanceLogDay[] =>
  replace ? days.map((day) => ({ ...day, loggedMinutes: 0 })) : days.filter((day) => day.loggedMinutes === 0);

/** Working weekdays (0 = Monday) and their minutes as a line: "Mon–Fri · 8:00 a day", or the week's total when they differ. */
const weekLine = (working: (readonly [number, number])[], locale: string | undefined, t: AttendanceTranslator): string | null => {
  if (working.length === 0) return null;
  const name = (weekday: number) =>
    new Intl.DateTimeFormat(locale, { weekday: "short" }).format(new Date(2024, 0, 1 + weekday)).replace(/\.$/, "");
  const contiguous = working.every(([weekday], i) => i === 0 || weekday === working[i - 1][0] + 1);
  const label = contiguous && working.length > 1
    ? `${name(working[0][0])}–${name(working[working.length - 1][0])}`
    : working.map(([weekday]) => name(weekday)).join(", ");
  return new Set(working.map(([, m]) => m)).size === 1
    ? t("tab.summary.scheduleDaily", { days: label, time: formatMinutes(working[0][1]) })
    : t("tab.summary.scheduleWeekly", { days: label, time: formatMinutes(working.reduce((n, [, m]) => n + m, 0)) });
};

/** The week a period's days describe — for a person with no schedule of their own, whose norm is the company's week. */
const scheduleLine = (days: AttendanceLogDay[], locale: string | undefined, t: AttendanceTranslator): string | null => {
  const byWeekday = new Map<number, number>();
  for (const day of days) {
    if (!day.employed || day.holiday || day.onLeave) continue;
    const weekday = (isoToDate(day.date).getDay() + 6) % 7;
    if (!byWeekday.has(weekday)) byWeekday.set(weekday, day.normMinutes);
  }
  return weekLine([...byWeekday.entries()].filter(([, m]) => m > 0).sort(([a], [b]) => a - b), locale, t);
};

const describeSchedule = (schedule: WorkSchedule, locale: string | undefined, t: AttendanceTranslator): string | null =>
  weekLine(WEEKDAY_FIELDS.map((f, i) => [i, Math.round(Number(schedule[f.key]) * 60)] as const).filter(([, m]) => m > 0), locale, t);

/**
 * A person's Attendance tab — the one place for their hours. One card on the left that changes with what is being
 * done (summary, a day, the form, copying, editing); the period's strip on the right, which does not; the logged days
 * under them. The person logs their own time, and a holder of `PEOPLE.ATTENDANCE_FOR_OTHERS` may log it for them.
 */
export const PersonAttendanceTab: FC<Props> = ({ userId, initialDay, openLog = false, onLogOpened }) => {
  const t = useTranslations("attendance");
  const locale = useDisplayLocale();
  const { user: me } = useCurrentUser();
  const [periodDate, setPeriodDate] = useState<string | null>(initialDay && ISO.test(initialDay) ? initialDay : null);
  const period = usePayPeriod(periodDate);
  const today = period.data?.today ?? null;
  const periodWindow = period.data
    ? { from: period.data.from, to: period.data.to, expectedUntil: today && today >= period.data.from && today <= period.data.to ? today : null }
    : null;
  const log = useAttendanceLog(userId, periodWindow);
  const capabilities = useAttendanceCapabilities(userId);
  const logTime = useLogAttendance();
  const amend = useAmendAttendance();
  const invalidate = useInvalidateAttendance();

  const canLog = Boolean(capabilities.data?.canLog);
  const own = me?.id === userId;
  const canChangeSchedule = Boolean(capabilities.data?.canEditSchedule) && !own;
  const schedules = useWorkSchedules(userId, Boolean(capabilities.data?.canViewSchedule));
  const [held, setHeld] = useState<ReadonlySet<string>>(() => new Set());
  const days = useMemo(() => withoutEntries(log.data?.days ?? [], held), [log.data, held]);
  const byDate = useMemo(() => new Map(days.map((d) => [d.date, d])), [days]);

  const [face, setFace] = useState<Face>({ kind: "summary" });
  const [picked, setPicked] = useState<string[]>([]);
  const [ranges, setRanges] = useState<TimeRange[]>([]);
  const [note, setNote] = useState("");
  // What the form opened with: time that differs from it was typed, and is not dropped without asking.
  const [startedWith, setStartedWith] = useState("");
  const [leaving, setLeaving] = useState<(() => void) | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<FormRefusal>(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [changingNext, setChangingNext] = useState(false);
  const [cancelingNext, setCancelingNext] = useState(false);
  // Picked days that already hold time: kept (the write lands on the empty ones) unless the reader says replace.
  const [replace, setReplace] = useState(false);
  const [holding, setHolding] = useState(false);
  const shortDates = useShortDates();
  // The day a drag started on, and what was picked before it: the drag adds its range to those.
  const drag = useRef<{ from: string; base: string[] } | null>(null);
  // The last day clicked: a Shift-click picks the range from it.
  const anchor = useRef<string | null>(null);
  // A logged day pressed while nothing is picked: released where it was, it opens; dragged off it, it picks a range.
  const press = useRef<string | null>(null);

  const workdayStart = log.data?.workdayStartMinutes ?? 540;
  const normOf = useCallback(
    (dates: string[]) => dates.map((d) => byDate.get(d)?.normMinutes ?? 0).find((m) => m > 0)
      ?? days.find((d) => d.normMinutes > 0)?.normMinutes ?? 480,
    [byDate, days],
  );
  const dayNorm = normOf(picked);
  const presets: Record<Preset, TimeRange> = {
    fullDay: { from: clockOfMinutes(workdayStart), to: clockOfMinutes(workdayStart + dayNorm) },
    halfDay: { from: clockOfMinutes(workdayStart), to: clockOfMinutes(workdayStart + Math.round(dayNorm / 2)) },
    oneHour: { from: clockOfMinutes(workdayStart), to: clockOfMinutes(workdayStart + 60) },
  };

  /** Puts times and a note into the form as its starting point. */
  const fill = useCallback((nextRanges: TimeRange[], nextNote: string) => {
    setRanges(nextRanges);
    setNote(nextNote);
    setStartedWith(typed(nextRanges, nextNote));
  }, []);
  const writing = face.kind === "log" || face.kind === "edit" || (face.kind === "day" && face.adding);
  const dirty = writing && typed(ranges, note) !== startedWith;
  /** Goes on, or asks first while the form holds time that is not saved. */
  const leave = (go: () => void) => {
    if (dirty) setLeaving(() => go);
    else go();
  };

  const reset = useCallback(() => {
    setFace({ kind: "summary" });
    setPicked([]);
    setRanges([]);
    setNote("");
    setError(null);
    setReplace(false);
  }, []);

  const openForm = useCallback((dates: string[]) => {
    setPicked(dates);
    // Always a fresh full day: times and a note left from an edit or another day are not this day's.
    fill([{ from: clockOfMinutes(workdayStart), to: clockOfMinutes(workdayStart + normOf(dates)) }], "");
    setFace({ kind: "log" });
    setError(null);
    setReplace(false);
  }, [workdayStart, normOf, fill]);

  // Opened with a day to log (the page, the widget, a reminder): the form on that day, once the period is read.
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || !openLog || !canLog || !log.data) return;
    opened.current = true;
    const day = initialDay && byDate.get(initialDay) ? initialDay : today;
    if (day) openForm([day]);
    onLogOpened?.();
  }, [openLog, canLog, log.data, initialDay, today, byDate, openForm, onLogOpened]);

  const refusal = (caught: unknown): FormRefusal => {
    const message =
      messageForError(caught);
    const code = caught instanceof ActionError ? caught.code : caught instanceof ApiError ? caught.code : undefined;
    // An overlap is about the times typed, so it belongs to the From field.
    return { message, onFrom: code === errorCodes.attendance.SPAN_OVERLAPS || code === errorCodes.attendance.PIECES_OVERLAP };
  };

  // ── The strip ──────────────────────────────────────────────────────────────────────────────────────────────────
  const picking = face.kind === "log" || face.kind === "copy";
  const picks = face.kind === "log" ? picked : face.kind === "copy" ? face.targets : [];
  const pickable = (day: AttendanceLogDay) => day.employed && !(face.kind === "copy" && day.date === face.source);
  const setPicks = (next: string[]) => {
    const sorted = [...new Set(next)].filter((d) => byDate.get(d) && pickable(byDate.get(d)!)).sort();
    if (face.kind === "copy") setFace({ ...face, targets: sorted });
    else if (sorted.length === 0) leave(reset);
    else setPicked(sorted);
  };
  const rangeTo = (from: string, to: string) => pickedRange(days, from, to);

  const onDayDown = (day: AttendanceLogDay, shiftKey: boolean) => {
    if (picking) {
      if (!pickable(day)) return;
      if (shiftKey && anchor.current) {
        setPicks([...picks, ...rangeTo(anchor.current, day.date)]);
        anchor.current = day.date;
        return;
      }
      anchor.current = day.date;
      if (picks.includes(day.date)) {
        setPicks(picks.filter((d) => d !== day.date));
        return;
      }
      drag.current = { from: day.date, base: picks };
      setPicks([...picks, day.date]);
      return;
    }
    if (dirty) {
      leave(() => {
        if (day.loggedMinutes > 0) openDay(day.date);
        else if (canLog && day.employed) openForm([day.date]);
      });
      return;
    }
    if (day.loggedMinutes > 0) {
      press.current = day.date;
      return;
    }
    if (!canLog || !day.employed) return;
    anchor.current = day.date;
    drag.current = { from: day.date, base: [] };
    openForm([day.date]);
  };
  const onDayEnter = (day: AttendanceLogDay) => {
    const from = dragFromPress(press.current, day.date, canLog);
    if (from) {
      press.current = null;
      anchor.current = from;
      drag.current = { from, base: [] };
      openForm(rangeTo(from, day.date).filter((d) => byDate.get(d)?.employed));
      return;
    }
    if (!drag.current || !picking) return;
    setPicks([...drag.current.base, ...rangeTo(drag.current.from, day.date)]);
  };
  const openDay = useCallback((date: string) => {
    setPicked([]);
    setFace({ kind: "day", date, adding: false });
    setError(null);
  }, []);
  const onDragEnd = useCallback(() => {
    drag.current = null;
    const date = press.current;
    press.current = null;
    if (date) openDay(date);
  }, [openDay]);

  // The browser took the gesture over (a touch scroll): what was pressed is let go, not opened.
  const onDragCancel = useCallback(() => {
    drag.current = null;
    press.current = null;
  }, []);

  /** Time off inside the picked range and not picked: the card says it is left out rather than leave a silent gap. */
  const leftOut = (dates: string[]): string[] => {
    if (dates.length < 2) return [];
    const [first, last] = [dates[0], dates[dates.length - 1]];
    const byName = new Map<string, string[]>();
    for (const day of days) {
      if (day.date < first || day.date > last || !day.onLeave || dates.includes(day.date)) continue;
      const name = day.leaveName
        ? day.paidLeave === false ? t("grid.unpaidLeave", { name: day.leaveName }) : day.leaveName
        : t("grid.timeOff");
      byName.set(name, [...(byName.get(name) ?? []), day.date]);
    }
    return [...byName.entries()].flatMap(([what, list]) =>
      runsOf(list).map(([from, to]) => t("tab.form.leftOut", { what, days: shortDates.range(from, to) })));
  };

  // ── Writes ─────────────────────────────────────────────────────────────────────────────────────────────────────
  const pieces = (rows: TimeRange[]) => rows.map((r) => ({ startTime: r.from, endTime: r.to }));

  /** The spans a replace takes away, as they were read: one added or changed since is not the reader's to drop. */
  const heldBy = (dates: string[]) =>
    dates.flatMap((d) => (byDate.get(d)?.entries ?? []).map((e) => ({ id: e.id, version: e.version })));

  /**
   * Writes on days some of which hold time. Kept, only the empty ones are written. Replaced, the whole write is held for
   * Undo: removing the days' spans journals, so it waits on the server for its moment like every removal.
   */
  const write = async (dates: string[], body: { description?: string; pieces: { startTime: string; endTime: string; description?: string | null }[] }, message: string): Promise<boolean> => {
    setError(null);
    const empty = dates.filter((d) => !byDate.get(d)?.loggedMinutes);
    if (replace && empty.length < dates.length) {
      setHolding(true);
      const held = await holdWithUndo({
        kind: "ATTENDANCE_DAYS_REPLACE",
        targetId: userId,
        payload: { userId, dates, replacing: heldBy(dates), ...body },
        message,
        invalidate,
      });
      setHolding(false);
      if (held) reset();
      return held;
    }
    try {
      await logTime.mutateAsync({ userId, body: { dates: empty, ...body } });
      showSuccess(message);
      reset();
      return true;
    } catch (caught) {
      setError(refusal(caught));
      return false;
    }
  };

  const submitLog = () => {
    const perDay = ranges.reduce((n, r) => n + ((minutesOfDay(r.to) ?? 0) - (minutesOfDay(r.from) ?? 0)), 0);
    const written = replace ? picked.length : picked.filter((d) => !byDate.get(d)?.loggedMinutes).length;
    return write(picked, { description: note, pieces: pieces(ranges) }, t("tab.toast.logged", { hours: hoursWords(perDay * written, t) }));
  };

  const submitAdd = async (date: string): Promise<boolean> => {
    setError(null);
    const minutes = ranges.reduce((n, r) => n + ((minutesOfDay(r.to) ?? 0) - (minutesOfDay(r.from) ?? 0)), 0);
    try {
      await logTime.mutateAsync({ userId, body: { dates: [date], description: note, pieces: pieces(ranges) } });
      showSuccess(t("tab.toast.logged", { hours: hoursWords(minutes, t) }));
      setFace({ kind: "day", date, adding: false });
      setRanges([]);
      setNote("");
      return true;
    } catch (caught) {
      setError(refusal(caught));
      return false;
    }
  };

  const submitCopy = (source: string, targets: string[]) => {
    const from = byDate.get(source);
    if (!from) return;
    const changing = replace ? targets.length : targets.filter((d) => !byDate.get(d)?.loggedMinutes).length;
    return write(
      targets,
      { pieces: from.entries.map((e) => ({ startTime: e.startTime, endTime: e.endTime, description: e.description })) },
      t("tab.toast.copied", { count: changing }),
    );
  };

  const submitEdit = async (entry: AttendanceEntry): Promise<boolean> => {
    setError(null);
    const range = ranges[0];
    try {
      await amend.mutateAsync({
        userId,
        entryId: entry.id,
        body: { startTime: range.from, endTime: range.to, description: note, version: entry.version },
      });
      showSuccess(t("log.updated"));
      setFace({ kind: "day", date: entry.workDate, adding: false });
      setRanges([]);
      setNote("");
      return true;
    } catch (caught) {
      setError(refusal(caught));
      return false;
    }
  };

  /** Save from the leave question; times that do not make a span go back to the form, which says what is wrong. */
  const saveDraft = async (): Promise<boolean> => {
    const written = replace ? picked.length : picked.filter((d) => !byDate.get(d)?.loggedMinutes).length;
    if (rangesMinutes(ranges) === null || ranges.length === 0 || (face.kind === "log" && written === 0)) {
      submitFormIn(cardRef);
      return false;
    }
    if (face.kind === "log") return submitLog();
    if (face.kind === "edit") return submitEdit(face.entry);
    return face.kind === "day" ? submitAdd(face.date) : false;
  };
  const save = useRef(saveDraft);
  useEffect(() => {
    save.current = saveDraft;
  });
  const { setDirty } = useProfileEditGuard();
  useEffect(() => {
    setDirty(dirty, () => save.current());
    return () => setDirty(false);
  }, [dirty, setDirty]);

  const deleteEntry = (entry: AttendanceEntry) => {
    setFace({ kind: "day", date: entry.workDate, adding: false });
    const release = () =>
      setHeld((ids) => {
        const next = new Set(ids);
        next.delete(entry.id);
        return next;
      });
    setHeld((ids) => new Set(ids).add(entry.id));
    void holdWithUndo({
      kind: "ATTENDANCE_ENTRY_DELETE",
      targetId: entry.id,
      payload: { userId, version: entry.version },
      message: t("tab.toast.deleted"),
      invalidate,
      onUndone: release,
      onSettled: release,
    }).then((ok) => {
      if (!ok) release();
    });
  };

  const inForce = today && schedules.data ? scheduleInForce(schedules.data, today) : null;
  const next = today && schedules.data ? scheduleAfter(schedules.data, today) : null;

  // ── The left card ──────────────────────────────────────────────────────────────────────────────────────────────
  const totals = log.data?.totals;
  const perDayMinutes = ranges.every((r) => minutesOfDay(r.from) !== null && minutesOfDay(r.to) !== null)
    ? ranges.reduce((n, r) => n + Math.max(0, (minutesOfDay(r.to) ?? 0) - (minutesOfDay(r.from) ?? 0)), 0)
    : null;
  const pickedDays = picked.map((d) => byDate.get(d)).filter((d): d is AttendanceLogDay => Boolean(d));
  const writtenDays = daysTheLogWrites(pickedDays, replace);

  let card;
  if (face.kind === "log") {
    card = (
      <LogFace
        dates={picked}
        offDays={pickedDays.some((day) => day.normMinutes === 0)}
        onTimeOff={pickedDays.length === 1 && Boolean(pickedDays[0].onLeave)}
        presets={presets}
        ranges={ranges}
        onRanges={setRanges}
        note={note}
        onNote={setNote}
        notice={beyondNormNotice(writtenDays, perDayMinutes, t, locale)}
        hasHours={pickedDays.filter((day) => day.loggedMinutes > 0)}
        replace={replace}
        onReplace={setReplace}
        leftOut={leftOut(picked)}
        error={error}
        busy={logTime.isPending || holding}
        onSubmit={() => void submitLog()}
        onCancel={reset}
      />
    );
  } else if (face.kind === "day" && byDate.get(face.date)) {
    const day = byDate.get(face.date)!;
    card = (
      <DayFace
        day={day}
        canLog={canLog}
        onClose={() => leave(reset)}
        onEdit={(entry) => leave(() => {
          fill([{ from: entry.startTime, to: entry.endTime }], entry.description ?? "");
          setError(null);
          setFace({ kind: "edit", entry });
        })}
        onAddTime={() => {
          const last = day.entries[day.entries.length - 1];
          fill([{ from: last?.endTime ?? clockOfMinutes(workdayStart), to: "" }], "");
          setError(null);
          setFace({ ...face, adding: true });
        }}
        onCopy={() => leave(() => {
          setError(null);
          setReplace(false);
          anchor.current = null;
          setFace({ kind: "copy", source: day.date, targets: [] });
        })}
        adding={face.adding ? (
          <AddTimeForm
            ranges={ranges}
            onRanges={setRanges}
            note={note}
            onNote={setNote}
            error={error}
            busy={logTime.isPending}
            onSubmit={() => void submitAdd(day.date)}
            onCancel={() => setFace({ ...face, adding: false })}
          />
        ) : undefined}
      />
    );
  } else if (face.kind === "copy" && byDate.get(face.source)) {
    const targetDays = face.targets.map((d) => byDate.get(d)).filter((d): d is AttendanceLogDay => Boolean(d));
    card = (
      <CopyFace
        source={byDate.get(face.source)!}
        targets={face.targets}
        offDays={targetDays.some((day) => day.normMinutes === 0)}
        hasHours={targetDays.filter((day) => day.loggedMinutes > 0)}
        replace={replace}
        onReplace={setReplace}
        error={error}
        busy={logTime.isPending || holding}
        onSubmit={() => void submitCopy(face.source, face.targets)}
        onCancel={() => setFace({ kind: "day", date: face.source, adding: false })}
      />
    );
  } else if (face.kind === "edit") {
    const day = byDate.get(face.entry.workDate);
    const range = ranges[0] ?? { from: face.entry.startTime, to: face.entry.endTime };
    const editMinutes = (minutesOfDay(range.to) ?? 0) - (minutesOfDay(range.from) ?? 0);
    card = (
      <EditFace
        entry={face.entry}
        range={range}
        onRange={(next) => setRanges([next])}
        note={note}
        onNote={setNote}
        // Amending replaces the entry's own minutes, so they are not counted twice against the day.
        notice={day ? beyondNormNotice([{ ...day, loggedMinutes: day.loggedMinutes - face.entry.minutes }], editMinutes > 0 ? editMinutes : null, t, locale) : null}
        error={error}
        busy={amend.isPending}
        onSave={() => void submitEdit(face.entry)}
        onDelete={() => deleteEntry(face.entry)}
        onCancel={() => setFace({ kind: "day", date: face.entry.workDate, adding: false })}
      />
    );
  } else {
    card = (
      <SummaryFace
        canLog={canLog}
        loggedMinutes={totals?.loggedMinutes ?? 0}
        expectedMinutes={totals?.expectedMinutes ?? 0}
        missingDays={totals?.missingDays ?? 0}
        overtimeMinutes={totals?.overtimeMinutes ?? 0}
        schedule={inForce ? describeSchedule(inForce, locale, t) : scheduleLine(days, locale, t)}
        nextSchedule={next ? {
          from: next.effectiveFrom,
          line: describeSchedule(next, locale, t),
          ...(canChangeSchedule ? { onChange: () => { setChangingNext(true); setScheduleOpen(true); }, onCancel: () => setCancelingNext(true) } : {}),
        } : null}
        // Stepping to another period keeps the last one on screen until it arrives; its totals would read as the new one's.
        loading={log.isLoading || log.isPlaceholderData || period.isPlaceholderData}
        onLog={() => today && openForm([today])}
      />
    );
  }

  const ringed = new Set<string>();
  if (face.kind === "day") ringed.add(face.date);
  if (face.kind === "copy") ringed.add(face.source);
  if (face.kind === "edit") ringed.add(face.entry.workDate);
  const pickedSet = new Set(face.kind === "log" ? picked : face.kind === "copy" ? face.targets : []);

  // A refetch that failed keeps what was read, and the form being filled over it; a refusal does not.
  if ([log, period].some((read) => read.error && (!read.data || read.error instanceof ForbiddenError))) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <ErrorState error={log.error ?? period.error} onRetry={() => void (period.error ? period.refetch() : log.refetch())} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div ref={cardRef} className="flex shrink-0 flex-col gap-2 xl:w-85">
          {card}
          {canChangeSchedule && face.kind === "summary" && (
            <Button type="button" variant="ghost" size="sm" className="self-start text-accent-text" onClick={() => { setChangingNext(false); setScheduleOpen(true); }}>
              <Icon icon={PencilEdit02Icon} size="sm" />
              {t("tab.summary.changeSchedule")}
            </Button>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-8">
          {period.data && (
            <AttendanceStrip
              from={period.data.from}
              to={period.data.to}
              today={period.data.today}
              days={days}
              loading={log.isLoading}
              picked={pickedSet}
              ringed={ringed}
              copying={face.kind === "copy" ? face.source : null}
              canLog={canLog}
              picking={picking}
              onPrevious={() => leave(() => {
                reset();
                setPeriodDate(period.data!.previousFrom);
              })}
              onNext={() => leave(() => {
                reset();
                setPeriodDate(period.data!.nextFrom);
              })}
              onDayDown={onDayDown}
              onDayEnter={onDayEnter}
              onDragEnd={onDragEnd}
              onDragCancel={onDragCancel}
            />
          )}
          <LoggedDays
            days={days}
            open={face.kind === "day" ? face.date : face.kind === "edit" ? face.entry.workDate : null}
            onOpen={(day) => leave(() => openDay(day.date))}
          />
        </div>
      </div>
      {canChangeSchedule && period.data && (
        <ChangeScheduleDialog
          userId={userId}
          firstName={log.data?.person.preferredName || log.data?.person.firstName || ""}
          current={inForce}
          editing={changingNext ? next : null}
          currentLine={inForce ? describeSchedule(inForce, locale, t) : scheduleLine(days, locale, t)}
          company={period.data}
          open={scheduleOpen}
          onOpenChange={setScheduleOpen}
        />
      )}
      {canChangeSchedule && (
        <CancelScheduleModal userId={userId} schedule={cancelingNext ? next : null} onClose={() => setCancelingNext(false)} />
      )}
      <ConfirmCancelModal
        isOpen={leaving !== null}
        onSaveAction={saveDraft}
        onCancelAction={() => setLeaving(null)}
        onConfirmAction={() => {
          const go = leaving;
          setLeaving(null);
          go?.();
        }}
      />
    </div>
  );
};

export default PersonAttendanceTab;
