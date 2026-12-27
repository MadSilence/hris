import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { useShortDates, useTimeFormatter } from "@/lib/date";
import { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import { halfOf, hasHalf, hoursOf, type LeaveSpan } from "./dayParts";

/** The sentences a span with a part of a day is written in — `leave.span.*` on screen, `notifications.presenter.span.*` in the inbox. */
export type SpanSentences = {
  day: (args: { date: string; part: string }) => string;
  range: (args: { start: string; startPart: string; end: string; endPart: string }) => string;
  hours: (args: { date: string; from: string; to: string }) => string;
};

type DateWriters = {
  date: (iso: string) => string;
  range: (start: string, end: string) => string;
  /** A time of day written `HH:mm`, on the reader's clock. */
  time: (clock: string) => string;
};

/** A whole hour as a time of day: 9 → "09:00". */
export const clockOfHour = (hour: number): string => `${String(hour).padStart(2, "0")}:00`;

/**
 * A leave's dates with its halves: "11 Dec, first half", "11 Dec second half – 13 Dec", "9 Dec – 11 Dec first half". Without a
 * half it is the plain range; a shared month ("9–11 Dec") is shortened only when no end names a half.
 */
export const leaveSpanText = (span: LeaveSpan, dates: DateWriters, say: SpanSentences): string => {
  const hours = hoursOf(span);
  if (hours) {
    return say.hours({
      date: dates.date(span.start),
      from: dates.time(clockOfHour(hours.fromHour)),
      to: dates.time(clockOfHour(hours.toHour)),
    });
  }
  if (!hasHalf(span)) return dates.range(span.start, span.end);
  if (span.start === span.end) {
    return say.day({ date: dates.date(span.start), part: halfOf(span.startPart) ?? halfOf(span.endPart) ?? TimeOffDayPart.FullDay });
  }
  return say.range({
    start: dates.date(span.start),
    startPart: halfOf(span.startPart) ?? TimeOffDayPart.FullDay,
    end: dates.date(span.end),
    endPart: halfOf(span.endPart) ?? TimeOffDayPart.FullDay,
  });
};

/** A request-like record's span: its dates and parts. */
export const spanOf = (r: {
  startDate: string;
  endDate: string;
  startPart?: LeaveSpan["startPart"];
  endPart?: LeaveSpan["endPart"];
  fromHour?: number | null;
  toHour?: number | null;
}): LeaveSpan => ({
  start: r.startDate, end: r.endDate, startPart: r.startPart, endPart: r.endPart, fromHour: r.fromHour, toHour: r.toHour,
});

/** {@link leaveSpanText} in the page's language and the company's date order — for render. */
export const useLeaveSpanText = () => {
  const t = useTranslations("leave");
  const shortDates = useShortDates();
  const times = useTimeFormatter();
  return useCallback(
    (span: LeaveSpan, options?: { weekday?: boolean; hideYear?: boolean }) =>
      leaveSpanText(
        span,
        {
          date: (iso) => shortDates.date(iso, options),
          range: (start, end) => shortDates.range(start, end, options),
          time: times.ofDay,
        },
        {
          day: (args) => t("span.day", args),
          range: (args) => t("span.range", args),
          hours: (args) => t("span.hours", args),
        },
      ),
    [t, shortDates, times],
  );
};
