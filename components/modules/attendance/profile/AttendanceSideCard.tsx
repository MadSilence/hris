"use client";

import { useState, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { AddIcon, Cancel01Icon, Copy01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Label } from "@/components/desact/label";
import { Textarea } from "@/components/desact/textarea";
import { FormError } from "@/components/feedback/FormError";
import { OptionalMark } from "@/components/ui/RequiredLabel";
import { cn } from "@/lib/cn";
import { useShortDates, useTimeFormatter } from "@/lib/date";
import { formatMinutes, type AttendanceEntry, type AttendanceLogDay } from "@/models/attendance";
import { TimeRanges, rangeError, rangesMinutes, type TimeRange } from "./TimeRanges";

type T = ReturnType<typeof useTranslations<"attendance">>;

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

// ── Summary ───────────────────────────────────────────────────────────────────────────────────────────────────────

export const SummaryFace: FC<{
  canLog: boolean;
  loggedMinutes: number;
  expectedMinutes: number;
  missingDays: number;
  overtimeMinutes: number;
  schedule: string | null;
  /** A schedule set from a later date: "From 15 Dec · Mon–Thu · 6:00 a day". */
  nextSchedule?: { from: string; line: string | null } | null;
  loading: boolean;
  onLog: () => void;
}> = ({ canLog, loggedMinutes, expectedMinutes, missingDays, overtimeMinutes, schedule, nextSchedule, loading, onLog }) => {
  const t = useTranslations("attendance");
  const dates = useShortDates();
  const share = expectedMinutes > 0 ? Math.min(1, loggedMinutes / expectedMinutes) : 0;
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
      {(missingDays > 0 || overtimeMinutes > 0) && (
        <div className="flex flex-col gap-1.5">
          {missingDays > 0 && (
            <span className="flex items-center gap-2 text-body text-primary">
              <span className="att-missing block size-4 rounded-glyph" />
              {t("tab.summary.missing", { count: missingDays })}
            </span>
          )}
          {overtimeMinutes > 0 && (
            <span className="text-body font-medium text-primary">{t("tab.summary.overtime", { time: formatMinutes(overtimeMinutes) })}</span>
          )}
        </div>
      )}
      {schedule && (
        <div className="flex flex-col border-t border-divider pt-3">
          <span className="text-hint font-medium text-tertiary">{t("tab.summary.schedule")}</span>
          <span className="text-body font-medium text-primary">{schedule}</span>
          {nextSchedule?.line && (
            <span className="text-label font-normal text-secondary">
              {t("tab.summary.nextSchedule", { date: dates.date(nextSchedule.from), schedule: nextSchedule.line })}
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
  return (
    <Shell>
      <Head
        title={dates.date(day.date, { weekday: true })}
        sub={t("tab.day.logged", { time: formatMinutes(day.loggedMinutes) })}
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
                <span className="truncate text-hint text-tertiary">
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
          <Button type="button" className="w-full" onClick={onCopy}>
            <Icon icon={Copy01Icon} size="sm" />
            {t("tab.day.copy")}
          </Button>
        </>
      )}
    </Shell>
  );
};

// ── The log form, and adding time to a day ────────────────────────────────────────────────────────────────────────

export type Preset = "fullDay" | "halfDay" | "oneHour";

export const LogFace: FC<{
  dates: string[];
  /** Some picked day has no norm — a weekend, a holiday — so the head counts days, not working days. */
  offDays: boolean;
  presets: Record<Preset, TimeRange>;
  ranges: TimeRange[];
  onRanges: (ranges: TimeRange[]) => void;
  note: string;
  onNote: (note: string) => void;
  notice: string | null;
  error: string | null;
  busy: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}> = ({ dates, offDays, presets, ranges, onRanges, note, onNote, notice, error, busy, onSubmit, onCancel }) => {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const shortDates = useShortDates();
  const [tried, setTried] = useState(false);
  const perDay = rangesMinutes(ranges);
  const total = perDay === null ? null : perDay * dates.length;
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
          if (dates.length === 0 || ranges.length === 0 || ranges.some((r) => rangeError(r) !== null)) return;
          onSubmit();
        }}
      >
        <Head
          label={t("log.logTitle")}
          title={title}
          sub={t(offDays ? "tab.form.days" : "tab.form.workingDays", { count: dates.length })}
          onClose={onCancel}
          closeLabel={tCommon("actions.close")}
        />
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(presets) as Preset[]).map((key) => (
            <button
              key={key}
              type="button"
              className={cn(
                "h-8 rounded-pill border px-3 text-label transition-colors",
                picked === key ? "border-transparent bg-accent-subtle text-accent-text" : "border-field bg-card text-primary hover:bg-subtle",
              )}
              onClick={() => onRanges([presets[key]])}
            >
              {t(`log.presets.${key}`)}
            </button>
          ))}
        </div>
        <TimeRanges ranges={ranges} onChange={onRanges} tried={tried} idPrefix="attendance-log" />
        <div className="flex flex-col gap-2">
          <Label htmlFor="attendance-note">{t("log.note")}<OptionalMark /></Label>
          <Textarea id="attendance-note" rows={2} className="min-h-18" value={note} onChange={(event) => onNote(event.target.value)} />
        </div>
        {notice && (
          <p className="rounded-control bg-status-pending-bg px-3 py-2 text-label font-normal text-status-pending-text" role="status">{notice}</p>
        )}
        <FormError message={error} />
        <div className="flex flex-col gap-2">
          <Button type="submit" className="w-full" loading={busy}>
            {total ? t("tab.form.log", { hours: hoursWords(total, t) }) : t("log.logTitle")}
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
  error: string | null;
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
      <TimeRanges ranges={ranges} onChange={onRanges} tried={tried} firstRemovable idPrefix="attendance-add" />
      <div className="flex flex-col gap-2">
        <Label htmlFor="attendance-add-note">{t("log.note")}<OptionalMark /></Label>
        <Textarea id="attendance-add-note" rows={2} className="min-h-18" value={note} onChange={(event) => onNote(event.target.value)} />
      </div>
      <FormError message={error} />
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
  error: string | null;
  busy: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}> = ({ source, targets, error, busy, onSubmit, onCancel }) => {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const dates = useShortDates();
  return (
    <Shell>
      <Head
        label={t("tab.copy.title")}
        title={dates.date(source.date, { weekday: true })}
        sub={t("tab.day.logged", { time: formatMinutes(source.loggedMinutes) })}
        onClose={onCancel}
        closeLabel={tCommon("actions.close")}
      />
      <div className="flex flex-col">
        <span className="text-hint font-medium text-tertiary">{t("tab.copy.to")}</span>
        <span className="text-body text-secondary">{t("tab.copy.picked", { count: targets.length })}</span>
      </div>
      <FormError message={error} />
      <div className="flex flex-col gap-2">
        {targets.length > 0 && (
          <Button type="button" className="w-full" loading={busy} onClick={onSubmit}>
            {t("tab.copy.submit", { count: targets.length })}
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
  notice: string | null;
  error: string | null;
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
        />
        <div className="flex flex-col gap-2">
          <Label htmlFor="attendance-edit-note">{t("log.note")}<OptionalMark /></Label>
          <Textarea id="attendance-edit-note" rows={2} className="min-h-18" value={note} onChange={(event) => onNote(event.target.value)} />
        </div>
        {notice && (
          <p className="rounded-control bg-status-pending-bg px-3 py-2 text-label font-normal text-status-pending-text" role="status">{notice}</p>
        )}
        <FormError message={error} />
        <div className="flex gap-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={onCancel}>{tCommon("actions.cancel")}</Button>
          <Button type="submit" className="flex-1" loading={busy}>{tCommon("actions.save")}</Button>
        </div>
        <Button type="button" variant="link" className="self-start text-danger-text" onClick={onDelete}>{t("tab.edit.delete")}</Button>
      </form>
    </Shell>
  );
};
