"use client";

import { nextDay } from "@/lib/date";
import { useEffect, useRef, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { Switch } from "@/components/desact/switch";
import { FieldError } from "@/components/desact/field-error";
import { DatePicker } from "@/components/ui/DatePicker";
import { FormError } from "@/components/feedback/FormError";
import { ConfirmCancelModal, submitFormIn, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { showSuccess } from "@/lib/errors/errorToast";
import { messageForError } from "@/lib/errors/errorMessages";
import { cn } from "@/lib/cn";
import { formatMinutes, WEEKDAY_FIELDS, type AttendancePayPeriod, type WeekdayHoursKey, type WorkSchedule, type WorkScheduleWriteRequest } from "@/models/attendance";
import { useAddWorkSchedule, useChangeWorkSchedule, useSetLogsHours } from "@/components/modules/attendance/hooks";
import { parseDuration } from "@/components/modules/attendance/lib";
import { ClosedPeriodWarning } from "./ClosedPeriodWarning";

/** The next schedule after a day, if one is set from a later date. */
export const scheduleAfter = (schedules: WorkSchedule[], day: string): WorkSchedule | null =>
  schedules.filter((s) => s.effectiveFrom > day).sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom))[0] ?? null;

export type CompanyWeek = Pick<AttendancePayPeriod, "today" | "workingDays" | "dailyNormMinutes" | "closedUntil">;

type Props = {
  userId: string;
  firstName: string;
  /** What the person works now — the window starts from it. */
  current: WorkSchedule | null;
  /** A schedule that has not started, changed in place; null sets a new one. */
  editing?: WorkSchedule | null;
  /** The sentence under the title: "Mon–Fri, 8:00 a day". */
  currentLine: string | null;
  /** The company's today (the default From is tomorrow), its week, and where its closed pay periods end. */
  company: CompanyWeek;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const ZERO = Object.fromEntries(WEEKDAY_FIELDS.map((f) => [f.key, 0])) as Record<WeekdayHoursKey, number>;

/** What the window holds, for telling a change from what it opened with; hours of an unticked day do not count. */
const shapeOf = (
  days: Set<WeekdayHoursKey>,
  perDay: boolean,
  same: string,
  each: Partial<Record<WeekdayHoursKey, string>>,
  from: string,
  logsHours: boolean,
) => {
  const picked = WEEKDAY_FIELDS.filter((f) => days.has(f.key)).map((f) => f.key);
  const hours = perDay ? picked.map((key) => each[key] ?? "") : [same];
  return JSON.stringify({ picked, perDay, hours, from, logsHours });
};

/** The company's own week, for somebody who has no schedule yet. */
const companyWeek = (week: CompanyWeek): Record<WeekdayHoursKey, number> => ({
  ...ZERO,
  ...Object.fromEntries(week.workingDays.map((day) => [`${day.toLowerCase()}Hours`, week.dailyNormMinutes / 60])),
});

/**
 * Sets a person's new work schedule from a date: which days they work and how long. What is in force is never edited —
 * a new schedule replaces it from its date, and the hours already counted stay as they were. Only one that has not
 * started is changed in place.
 */
export const ChangeScheduleDialog: FC<Props> = ({ userId, firstName, current, editing = null, currentLine, company, open, onOpenChange }) => {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const add = useAddWorkSchedule();
  const change = useChangeWorkSchedule();
  const setLogsHours = useSetLogsHours();

  const { today } = company;
  const start = editing ?? current ?? companyWeek(company);
  const usual = company.dailyNormMinutes / 60;
  const [days, setDays] = useState<Set<WeekdayHoursKey>>(new Set());
  const [perDay, setPerDay] = useState(false);
  const [same, setSame] = useState(formatMinutes(company.dailyNormMinutes));
  const [each, setEach] = useState<Record<WeekdayHoursKey, string>>({} as Record<WeekdayHoursKey, string>);
  const [from, setFrom] = useState(nextDay(today));
  const [tried, setTried] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The window lives on the Attendance tab, which only a person whose hours are counted has: it always opens on.
  const [logsHours, setLogs] = useState(true);
  const [opened, setOpened] = useState("");

  useEffect(() => {
    if (!open) return;
    const picked = new Set(WEEKDAY_FIELDS.filter((f) => Number(start[f.key]) > 0).map((f) => f.key));
    const hours = WEEKDAY_FIELDS.map((f) => Number(start[f.key])).filter((h) => h > 0);
    setDays(picked);
    setPerDay(new Set(hours).size > 1);
    setSame(formatMinutes((hours[0] ?? usual) * 60));
    setEach(Object.fromEntries(WEEKDAY_FIELDS.map((f) => [f.key, formatMinutes((Number(start[f.key]) || hours[0] || usual) * 60)])) as Record<WeekdayHoursKey, string>);
    const startsOn = editing?.effectiveFrom ?? nextDay(today);
    setFrom(startsOn);
    setTried(false);
    setError(null);
    setLogs(true);
    setOpened(shapeOf(picked, new Set(hours).size > 1, formatMinutes((hours[0] ?? usual) * 60),
      Object.fromEntries(WEEKDAY_FIELDS.map((f) => [f.key, formatMinutes((Number(start[f.key]) || hours[0] || usual) * 60)])), startsOn, true));
    // The window starts from what is in force each time it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const valid = (text: string) => {
    const minutes = parseDuration(text);
    return minutes !== null && minutes > 0 && minutes <= 24 * 60;
  };
  const toggle = (key: WeekdayHoursKey) =>
    setDays((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const save = async () => {
    setTried(true);
    if (days.size === 0 || !from) return;
    if (perDay ? [...days].some((key) => !valid(each[key] ?? "")) : !valid(same)) return;
    const body = { effectiveFrom: from } as WorkScheduleWriteRequest;
    for (const field of WEEKDAY_FIELDS) {
      const text = perDay ? each[field.key] : same;
      body[field.key] = days.has(field.key) ? Math.round(((parseDuration(text ?? "") ?? 0) / 60) * 100) / 100 : 0;
    }
    setError(null);
    // Turning hours off with the schedule as it was writes only the switch: a copy of the schedule would be noise.
    const unchanged = current !== null && WEEKDAY_FIELDS.every((field) => Number(current[field.key]) === body[field.key]);
    try {
      if (editing) await change.mutateAsync({ userId, scheduleId: editing.id, body });
      else if (logsHours || !unchanged) await add.mutateAsync({ userId, body });
      if (!logsHours) await setLogsHours.mutateAsync({ userId, logsHours: false });
      showSuccess(t(logsHours ? "changeSchedule.saved" : "changeSchedule.savedOff", { name: firstName }));
      onOpenChange(false);
    } catch (caught) {
      setError(messageForError(caught));
    }
  };

  const dirty = opened !== "" && shapeOf(days, perDay, same, each, from, logsHours) !== opened;
  const leaveFormRef = useRef<HTMLDivElement>(null);
  const busy = add.isPending || change.isPending || setLogsHours.isPending;
  const discard = useConfirmDiscard({
    dirty,
    busy,
    onClose: () => onOpenChange(false),
    onSave: () => submitFormIn(leaveFormRef),
  });

  return (
    <>
    <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : discard.requestClose())}>
      <DialogContent ref={leaveFormRef} className="sm:max-w-130">
        <DialogHeader>
          <DialogTitle>{t("changeSchedule.title")}</DialogTitle>
          {currentLine && (
            <DialogDescription>{t("changeSchedule.now", { name: firstName, schedule: currentLine })}</DialogDescription>
          )}
        </DialogHeader>
        <form
          noValidate
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <div className="flex flex-col gap-2">
            <Label>{t("changeSchedule.workingDays")}</Label>
            <div className="flex gap-1.5">
              {WEEKDAY_FIELDS.map((field) => (
                <button
                  key={field.key}
                  type="button"
                  aria-pressed={days.has(field.key)}
                  className={cn(
                    "h-9 flex-1 rounded-pill border text-label transition-colors",
                    days.has(field.key)
                      ? "border-accent-subtle bg-accent-subtle text-accent-text"
                      : "border-field bg-card text-secondary hover:bg-subtle",
                  )}
                  onClick={() => toggle(field.key)}
                >
                  {tCommon(field.labelKey)}
                </button>
              ))}
            </div>
            <FieldError>{tried && days.size === 0 ? t("changeSchedule.pickDay") : null}</FieldError>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="schedule-hours">{t("changeSchedule.hoursADay")}<RequiredMark /></Label>
            {perDay ? (
              <div className="grid grid-cols-4 gap-3">
                {WEEKDAY_FIELDS.filter((f) => days.has(f.key)).map((field) => (
                  <div key={field.key} className="flex flex-col gap-1">
                    <Label htmlFor={`schedule-${field.key}`} className="text-tertiary">{tCommon(field.labelKey)}</Label>
                    <Input
                      id={`schedule-${field.key}`}
                      value={each[field.key] ?? ""}
                      aria-invalid={tried && !valid(each[field.key] ?? "")}
                      onChange={(event) => setEach((current) => ({ ...current, [field.key]: event.target.value }))}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Input id="schedule-hours" className="w-30" value={same} aria-invalid={tried && !valid(same)} onChange={(event) => setSame(event.target.value)} />
                <Button type="button" variant="link" size="sm" onClick={() => setPerDay(true)}>
                  {t("changeSchedule.eachDay")}
                </Button>
              </div>
            )}
            <FieldError>
              {tried && (perDay ? [...days].some((key) => !valid(each[key] ?? "")) : !valid(same)) ? t("schedule.modal.hoursInvalid") : null}
            </FieldError>
            {perDay && (
              <Button type="button" variant="link" size="sm" className="self-start" onClick={() => setPerDay(false)}>
                {t("changeSchedule.sameHours")}
              </Button>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="schedule-from">{t("changeSchedule.from")}<RequiredMark /></Label>
            <DatePicker id="schedule-from" className="w-55" value={from} onChange={setFrom} withWeekday clearable={false} />
            <ClosedPeriodWarning from={from} closedUntil={company.closedUntil} />
            <FieldError>{tried && !from ? t("schedule.modal.fromRequired") : null}</FieldError>
          </div>

          {!editing && (
            <div className="flex items-center justify-between gap-4 border-t border-divider pt-4">
              <Label htmlFor="schedule-logs-hours" className="text-body text-primary">
                {t("changeSchedule.logsHours", { name: firstName })}
              </Label>
              <Switch id="schedule-logs-hours" checked={logsHours} onCheckedChange={setLogs} />
            </div>
          )}

          <FormError message={error} />
          <DialogFooter>
            <DialogCancel variant="ghost" onClick={discard.requestClose}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="submit" loading={busy}>{t("changeSchedule.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    <ConfirmCancelModal {...discard.confirmProps} />
    </>
  );
};
