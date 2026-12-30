"use client";

import { useState, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { AddIcon, CalendarRemove01Icon, Cancel01Icon, Copy01Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Label } from "@/components/desact/label";
import { Textarea } from "@/components/desact/textarea";
import { FormError } from "@/components/feedback/FormError";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { OptionalMark } from "@/components/ui/RequiredLabel";
import { useHint } from "@/components/modules/hints";
import { cn } from "@/lib/cn";
import { useShortDates, useTimeFormatter, nextDay } from "@/lib/date";
import { formatMinutes, type AttendanceEntry, type AttendanceLogDay } from "@/models/attendance";
import { TimeRanges, rangeError, rangesMinutes, type TimeRange } from "./TimeRanges";

type T = ReturnType<typeof useTranslations<"attendance">>;

/** What the form says about time going past a day's norm: a title for one day, lines for several. */
export type LogNotice = { title?: string; lines: string[] } | null;

/** The quiet block over the form's buttons: the time is logged whatever it says. */
const NoticeBlock: FC<{ notice: LogNotice }> = ({ notice }) =>
  notice ? (
    <div className="flex flex-col gap-0.5 rounded-tint bg-subtle p-3.5" role="status">
      {notice.title && <span className="text-body font-semibold text-primary">{notice.title}</span>}
      {notice.lines.map((line) => (
        <span key={line} className="text-label font-normal text-secondary">{line}</span>
      ))}
    </div>
  ) : null;

/** "Log 4 hours" for whole hours, "Log 9:30 hours" otherwise. */
const logLabel = (minutes: number, t: T): string =>
  minutes % 60 === 0 ? t("tab.form.log", { hours: hoursWords(minutes, t) }) : t("tab.form.logTime", { time: formatMinutes(minutes) });

/** "104 hours" for whole hours, "7:30" otherwise — how a count of time is said on a button or a toast. */
export const hoursWords = (minutes: number, t: T): string =>
  minutes % 60 === 0 ? t("tab.hoursCount", { count: minutes / 60 }) : formatMinutes(minutes);

const Shell: FC<{ children: ReactNode; className?: string }> = ({ children, className }) => (
  <div className={cn("flex flex-col gap-4 rounded-card border border-divider bg-card px-5 py-4", className)}>{children}</div>
);

const Head: FC<{ label?: string; title: string; sub?: string; onClose?: () => void; closeLabel: string }> = ({
  label, title, sub, onClose, closeLabel,
}) => (
  <div className="flex items-start justify-between gap-2">
    <div className="flex min-w-0 flex-col">
      {label && <span className="text-hint font-medium text-tertiary">{label}</span>}
      <span className="text-dialog-title text-primary">{title}</span>
      {sub && <span className="text-body text-secondary">{sub}</span>}
    </div>
    {onClose && (
      <Button type="button" variant="ghost" size="icon-sm" className="-mr-1.5" aria-label={closeLabel} onClick={onClose}>
        <Icon icon={Cancel01Icon} size="sm" />
      </Button>
    )}
  </div>
);

/** A choice among a few, as the product's chip: the picked one in the accent's muted fill, never Ink. */
const ChoiceChip: FC<{ picked: boolean; onClick: () => void; children: ReactNode }> = ({ picked, onClick, children }) => (
  <button
    type="button"
    aria-pressed={picked}
    className={cn(
      "h-8 rounded-pill border px-3 text-label transition-colors",
      picked ? "border-transparent bg-accent-subtle text-accent-text" : "border-field bg-card text-primary hover:bg-subtle",
    )}
    onClick={onClick}
  >
    {children}
  </button>
);

/**
 * Picked days that already hold time: which they are, and whether the write keeps their hours (it lands only on the
 * empty days) or replaces them.
 */
export const HasHours: FC<{
  days: AttendanceLogDay[];
  replace: boolean;
  onReplace: (replace: boolean) => void;
  /** With Replace: what the days' hours become. */
  replaceLine: string | null;
}> = ({ days, replace, onReplace, replaceLine }) => {
  const t = useTranslations("attendance");
  const dates = useShortDates();
  if (days.length === 0) return null;
  return (
    <div className="flex flex-col gap-2.5 rounded-tint bg-subtle p-3.5">
      <div className="flex flex-col">
        <span className="text-body font-semibold text-primary">{t("tab.form.hasHours", { count: days.length })}</span>
        <span className="text-label font-normal text-secondary">
          {runsOf(days.map((d) => d.date)).map(([from, to]) => dates.range(from, to, { weekday: true })).join(", ")}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <ChoiceChip picked={!replace} onClick={() => onReplace(false)}>{t("tab.form.keep")}</ChoiceChip>
        <ChoiceChip picked={replace} onClick={() => onReplace(true)}>{t("tab.form.replace")}</ChoiceChip>
      </div>
      {replace && replaceLine && <span className="text-label font-normal text-secondary">{replaceLine}</span>}
    </div>
  );
};

/** Sorted dates as runs of consecutive calendar days, each its first and last. */
export const runsOf = (dates: string[]): [string, string][] => {
  const runs: [string, string][] = [];
  for (const date of [...dates].sort()) {
    const last = runs[runs.length - 1];
    if (last && nextDay(last[1]) === date) last[1] = date;
    else runs.push([date, date]);
  }
  return runs;
};

// ── Summary ───────────────────────────────────────────────────────────────────────────────────────────────────────

export const SummaryFace: FC<{
  canLog: boolean;
  loggedMinutes: number;
  expectedMinutes: number;
  missingDays: number;
  overtimeMinutes: number;
  schedule: string | null;
  /** A schedule set from a later date: "From 15 Dec · Mon–Thu · 6:00 a day". */
  nextSchedule?: { from: string; line: string | null; onChange?: () => void; onCancel?: () => void } | null;
  loading: boolean;
  onLog: () => void;
}> = ({ canLog, loggedMinutes, expectedMinutes, missingDays, overtimeMinutes, schedule, nextSchedule, loading, onLog }) => {
  const t = useTranslations("attendance");
  const dates = useShortDates();
  const share = !loading && expectedMinutes > 0 ? Math.min(1, loggedMinutes / expectedMinutes) : 0;
  return (
    <Shell>
      {canLog && (
        <Button type="button" className="w-full" onClick={onLog}>
          <Icon icon={AddIcon} size="sm" />
          {t("log.logTitle")}
        </Button>
      )}
      <div className="flex flex-col gap-2">
        <span className="text-hint font-medium text-tertiary">{t("tab.summary.loggedThisPeriod")}</span>
        {loading ? (
          <span className="shimmer h-10 w-32 rounded-control" />
        ) : (
          <span className="flex items-baseline gap-2">
            <span className="text-status-tile tabular-nums text-primary">{formatMinutes(loggedMinutes)}</span>
            <span className="text-body tabular-nums text-tertiary">{t("tab.summary.of", { time: formatMinutes(expectedMinutes) })}</span>
          </span>
        )}
        <span className="h-1.5 w-full overflow-hidden rounded-pill bg-mist">
          <span className="block h-full rounded-pill bg-accent" style={{ width: `${share * 100}%` }} />
        </span>
      </div>
      {loading ? (
        <span className="shimmer h-4 w-40 rounded-control" />
      ) : (missingDays > 0 || overtimeMinutes > 0) && (
        <div className="flex flex-col gap-4">
          {missingDays > 0 && (
            <span className="flex items-center gap-2.5 text-body font-medium text-primary">
              <span aria-hidden className="att-missing block size-4 rounded-mark" />
              {t("tab.summary.missing", { count: missingDays })}
            </span>
          )}
          {overtimeMinutes > 0 && (
            <span className="flex items-center gap-2.5 text-body font-medium text-primary">
              <span aria-hidden className="block size-4 rounded-mark bg-accent-ring" />
              {t("tab.summary.overtime", { time: formatMinutes(overtimeMinutes) })}
            </span>
          )}
        </div>
      )}
      {schedule && (
        <div className="flex flex-col border-t border-divider pt-3">
          <span className="text-hint font-medium text-tertiary">{t("tab.summary.schedule")}</span>
          <span className="text-body font-medium text-primary">{schedule}</span>
          {nextSchedule?.line && (
            <span className="flex items-center justify-between gap-2 text-label font-normal text-secondary">
              {t("tab.summary.nextSchedule", { date: dates.date(nextSchedule.from), schedule: nextSchedule.line })}
              {nextSchedule.onChange && nextSchedule.onCancel && (
                <RowActionsMenu label={t("schedule.actions", { date: dates.date(nextSchedule.from) })}>
                  <RowAction icon={<Icon icon={PencilEdit02Icon} size="sm" className="text-tertiary" />} onClick={nextSchedule.onChange}>
                    {t("schedule.change")}
                  </RowAction>
                  <RowActionDestructive icon={<Icon icon={CalendarRemove01Icon} size="sm" />} onClick={nextSchedule.onCancel}>
                    {t("schedule.cancel")}
                  </RowActionDestructive>
                </RowActionsMenu>
              )}
            </span>
          )}
        </div>
      )}
    </Shell>
  );
};

// ── A day ─────────────────────────────────────────────────────────────────────────────────────────────────────────

export const DayFace: FC<{
  day: AttendanceLogDay;
  canLog: boolean;
  onClose: () => void;
  onEdit: (entry: AttendanceEntry) => void;
  onAddTime: () => void;
  onCopy: () => void;
  adding?: ReactNode;
}> = ({ day, canLog, onClose, onEdit, onAddTime, onCopy, adding }) => {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const dates = useShortDates();
  const formatTime = useTimeFormatter();
  const copyHint = useHint("copy-day", canLog && !adding && day.entries.length > 0);
  return (
    <Shell>
      <Head
        label={t("tab.day.label")}
        title={dates.date(day.date, { weekday: true })}
        sub={formatMinutes(day.loggedMinutes)}
        onClose={onClose}
        closeLabel={tCommon("actions.close")}
      />
      <ul className="flex flex-col">
        {day.entries.map((entry) => {
          const span = `${formatTime.ofDay(entry.startTime)} – ${formatTime.ofDay(entry.endTime)}`;
          const content = (
            <>
              <span className="flex items-center justify-between gap-2">
                <span className="text-body font-medium tabular-nums text-primary">{span}</span>
                <span className="text-body tabular-nums text-secondary">{formatMinutes(entry.minutes)}</span>
              </span>
              {entry.description && <span className="truncate text-label font-normal text-secondary">{entry.description}</span>}
              {/* Somebody else wrote it; a writer since deleted is still somebody else, unnamed. */}
              {entry.loggedBy && entry.loggedBy.id !== entry.userId && (
                <span className="truncate text-label font-normal text-tertiary">
                  {t("log.loggedBy", { name: entry.loggedBy.fullName ?? t("log.loggedByUnknown") })}
                </span>
              )}
            </>
          );
          return (
            <li key={entry.id} className="border-b border-divider last:border-b-0">
              {canLog ? (
                <button type="button" className="flex w-full flex-col gap-0.5 py-2.5 text-left hover:bg-subtle" onClick={() => onEdit(entry)}>
                  {content}
                </button>
              ) : (
                <div className="flex flex-col gap-0.5 py-2.5">{content}</div>
              )}
            </li>
          );
        })}
      </ul>
      {adding}
      {canLog && !adding && (
        <>
          <Button type="button" variant="ghost" size="sm" className="-ml-2 -mt-2 self-start text-accent-text" onClick={onAddTime}>
            <Icon icon={AddIcon} size="sm" />
            {t("tab.form.addTime")}
          </Button>
          {day.entries.length > 0 && (
            <Button type="button" className="w-full" onClick={onCopy} {...copyHint}>
              <Icon icon={Copy01Icon} size="sm" />
              {t("tab.day.copy")}
            </Button>
          )}
        </>
      )}
    </Shell>
  );
};

// ── The log form, and adding time to a day ────────────────────────────────────────────────────────────────────────

export type Preset = "fullDay" | "halfDay" | "oneHour";

/** A refused write; `onFrom` when the refusal is about the start time — an overlap — so it shows under From. */
export type FormRefusal = { message: string; onFrom?: boolean } | null;

const formLine = (error: FormRefusal, hasFrom: boolean): string | null => (error && !(hasFrom && error.onFrom) ? error.message : null);
const fromLine = (error: FormRefusal): string | null => (error?.onFrom ? error.message : null);

export const LogFace: FC<{
  dates: string[];
  /** Some picked day has no norm — a weekend, a holiday — so the head counts days, not working days. */
  offDays: boolean;
  /** The one picked day is leave: it says so, rather than that nobody works that day. */
  onTimeOff?: boolean;
  presets: Record<Preset, TimeRange>;
  ranges: TimeRange[];
  onRanges: (ranges: TimeRange[]) => void;
  note: string;
  onNote: (note: string) => void;
  notice: LogNotice;
  /** The picked days that already hold time, and whether the write replaces it. */
  hasHours: AttendanceLogDay[];
  replace: boolean;
  onReplace: (replace: boolean) => void;
  /** Time off inside the picked range, left out of it: "Annual leave 23 – 27 Nov is left out". */
  leftOut: string[];
  error: FormRefusal;
  busy: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}> = ({
  dates, offDays, onTimeOff = false, presets, ranges, onRanges, note, onNote, notice, hasHours, replace, onReplace, leftOut, error, busy, onSubmit,
  onCancel,
}) => {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const shortDates = useShortDates();
  const [tried, setTried] = useState(false);
  const perDay = rangesMinutes(ranges);
  const written = replace ? dates.length : dates.length - hasHours.length;
  const total = perDay === null ? null : perDay * written;
  const formatTime = useTimeFormatter();
  const spans = ranges.map((r) => `${formatTime.ofDay(r.from)} – ${formatTime.ofDay(r.to)}`).join(" · ");
  const picked = (Object.keys(presets) as Preset[]).find((key) =>
    ranges.length === 1 && ranges[0].from === presets[key].from && ranges[0].to === presets[key].to);
  const title = dates.length === 0 ? "" : shortDates.range(dates[0], dates[dates.length - 1]);

  return (
    <Shell>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (written === 0 || ranges.length === 0 || ranges.some((r) => rangeError(r) !== null)) return;
          onSubmit();
        }}
      >
        <Head
          label={t("log.logTitle")}
          title={title}
          sub={onTimeOff && dates.length === 1
            ? t("tab.form.onTimeOff")
            : offDays && dates.length === 1
            ? t("tab.form.notWorkingDay")
            : t(offDays ? "tab.form.days" : "tab.form.workingDays", { count: dates.length })}
          onClose={onCancel}
          closeLabel={tCommon("actions.close")}
        />
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(presets) as Preset[]).map((key) => (
            <ChoiceChip key={key} picked={picked === key} onClick={() => onRanges([presets[key]])}>
              {t(`log.presets.${key}`)}
            </ChoiceChip>
          ))}
        </div>
        <TimeRanges ranges={ranges} onChange={onRanges} tried={tried} idPrefix="attendance-log" fromError={fromLine(error)} />
        <div className="flex flex-col gap-2">
          <Label htmlFor="attendance-note">{t("log.note")}<OptionalMark /></Label>
          <Textarea id="attendance-note" rows={2} className="min-h-18" value={note} onChange={(event) => onNote(event.target.value)} />
        </div>
        {leftOut.map((line) => (
          <p key={line} className="text-label font-normal text-secondary">{line}</p>
        ))}
        <HasHours days={hasHours} replace={replace} onReplace={onReplace} replaceLine={spans ? t("tab.form.replaceLine", { spans }) : null} />
        <NoticeBlock notice={notice} />
        <FormError message={formLine(error, true)} />
        <div className="flex flex-col gap-2">
          <Button type="submit" className="w-full" loading={busy} disabled={written === 0}>
            {total ? logLabel(total, t) : t("log.logTitle")}
          </Button>
          <Button type="button" variant="ghost" className="w-full" onClick={onCancel}>{tCommon("actions.cancel")}</Button>
        </div>
      </form>
    </Shell>
  );
};

/** New rows under a day's entries: "Add 1:30" writes them as entries of that day. */
export const AddTimeForm: FC<{
  ranges: TimeRange[];
  onRanges: (ranges: TimeRange[]) => void;
  note: string;
  onNote: (note: string) => void;
  error: FormRefusal;
  busy: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}> = ({ ranges, onRanges, note, onNote, error, busy, onSubmit, onCancel }) => {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const [tried, setTried] = useState(false);
  const minutes = rangesMinutes(ranges);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (ranges.length === 0 || ranges.some((r) => rangeError(r) !== null)) return;
        onSubmit();
      }}
    >
      <TimeRanges ranges={ranges} onChange={onRanges} tried={tried} firstRemovable idPrefix="attendance-add" fromError={fromLine(error)} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="attendance-add-note">{t("log.note")}<OptionalMark /></Label>
        <Textarea id="attendance-add-note" rows={2} className="min-h-18" value={note} onChange={(event) => onNote(event.target.value)} />
      </div>
      <FormError message={formLine(error, true)} />
      <div className="flex flex-col gap-2">
        <Button type="submit" className="w-full" loading={busy}>
          {minutes ? t("tab.form.add", { time: formatMinutes(minutes) }) : t("tab.form.addTime")}
        </Button>
        <Button type="button" variant="ghost" className="w-full" onClick={onCancel}>{tCommon("actions.cancel")}</Button>
      </div>
    </form>
  );
};

// ── Copy a day ────────────────────────────────────────────────────────────────────────────────────────────────────

export const CopyFace: FC<{
  source: AttendanceLogDay;
  targets: string[];
  /** Some target has no norm — a weekend, a holiday — so the count says days, not working days. */
  offDays: boolean;
  hasHours: AttendanceLogDay[];
  replace: boolean;
  onReplace: (replace: boolean) => void;
  error: FormRefusal;
  busy: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}> = ({ source, targets, offDays, hasHours, replace, onReplace, error, busy, onSubmit, onCancel }) => {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const dates = useShortDates();
  const formatTime = useTimeFormatter();
  const spans = source.entries.map((e) => `${formatTime.ofDay(e.startTime)} – ${formatTime.ofDay(e.endTime)}`).join(" · ");
  const changing = replace ? targets.length : targets.length - hasHours.length;
  return (
    <Shell>
      <Head
        label={t("tab.copy.title")}
        title={dates.date(source.date, { weekday: true })}
        sub={`${spans} · ${formatMinutes(source.loggedMinutes)}`}
        onClose={onCancel}
        closeLabel={tCommon("actions.close")}
      />
      <div className="flex flex-col">
        <span className="text-hint font-medium text-tertiary">{t("tab.copy.to")}</span>
        {targets.length > 0 && (
          <span className="text-body font-medium text-primary">{dates.range(targets[0], targets[targets.length - 1])}</span>
        )}
        <span className="text-label font-normal text-secondary">
          {t(offDays ? "tab.copy.pickedDays" : "tab.copy.pickedWorking", { count: targets.length })}
        </span>
      </div>
      <HasHours
        days={hasHours}
        replace={replace}
        onReplace={onReplace}
        replaceLine={spans ? t("tab.form.replaceLine", { spans }) : null}
      />
      <FormError message={formLine(error, false)} />
      <div className="flex flex-col gap-2">
        {changing > 0 && (
          <Button type="button" className="w-full" loading={busy} onClick={onSubmit}>
            {t("tab.copy.submit", { count: changing })}
          </Button>
        )}
        <Button type="button" variant="ghost" className="w-full" onClick={onCancel}>{tCommon("actions.cancel")}</Button>
      </div>
    </Shell>
  );
};

// ── Edit an entry ─────────────────────────────────────────────────────────────────────────────────────────────────

export const EditFace: FC<{
  entry: AttendanceEntry;
  range: TimeRange;
  onRange: (range: TimeRange) => void;
  note: string;
  onNote: (note: string) => void;
  notice: LogNotice;
  error: FormRefusal;
  busy: boolean;
  onSave: () => void;
  onDelete: () => void;
  onCancel: () => void;
}> = ({ entry, range, onRange, note, onNote, notice, error, busy, onSave, onDelete, onCancel }) => {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const dates = useShortDates();
  const [tried, setTried] = useState(false);
  return (
    <Shell>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (rangeError(range) !== null) return;
          onSave();
        }}
      >
        <Head
          label={t("tab.edit.title")}
          title={dates.date(entry.workDate, { weekday: true })}
          onClose={onCancel}
          closeLabel={tCommon("actions.close")}
        />
        <TimeRanges
          ranges={[range]}
          onChange={(next) => next[0] && onRange(next[0])}
          tried={tried}
          idPrefix="attendance-edit"
          allowAdd={false}
          fromError={fromLine(error)}
        />
        <div className="flex flex-col gap-2">
          <Label htmlFor="attendance-edit-note">{t("log.note")}<OptionalMark /></Label>
          <Textarea id="attendance-edit-note" rows={2} className="min-h-18" value={note} onChange={(event) => onNote(event.target.value)} />
        </div>
        <NoticeBlock notice={notice} />
        <FormError message={formLine(error, true)} />
        <div className="flex gap-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={onCancel}>{tCommon("actions.cancel")}</Button>
          <Button type="submit" className="flex-1" loading={busy}>{tCommon("actions.save")}</Button>
        </div>
        <Button type="button" variant="link" className="self-start text-danger-text" onClick={onDelete}>{t("tab.edit.delete")}</Button>
      </form>
    </Shell>
  );
};
