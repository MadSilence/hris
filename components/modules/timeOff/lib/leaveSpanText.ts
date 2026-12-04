import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { useShortDates } from "@/lib/date";
import { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import { halfOf, hasHalf, type LeaveSpan } from "./dayParts";

/** The two sentences a span with a half is written in — `leave.span.*` on screen, `notifications.presenter.span.*` in the inbox. */
export type SpanSentences = {
  day: (args: { date: string; part: string }) => string;
  range: (args: { start: string; startPart: string; end: string; endPart: string }) => string;
};

type DateWriters = {
  date: (iso: string) => string;
  range: (start: string, end: string) => string;
};

/**
 * A leave's dates with its halves (TIME_OFF.md § "Half days" 7, 9): "11 Dec, morning", "11 Dec afternoon – 13 Dec",
 * "9 – 11 Dec morning" written as "9 Dec – 11 Dec morning". Without a half it is the plain range, exactly as before —
 * a span shared with a month ("9–11 Dec") is only shortened when no half has to be named at an end.
 */
export const leaveSpanText = (span: LeaveSpan, dates: DateWriters, say: SpanSentences): string => {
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
}): LeaveSpan => ({ start: r.startDate, end: r.endDate, startPart: r.startPart, endPart: r.endPart });

/** {@link leaveSpanText} in the page's language and the company's date order — for render. */
export const useLeaveSpanText = () => {
  const t = useTranslations("leave");
  const shortDates = useShortDates();
  return useCallback(
    (span: LeaveSpan, options?: { weekday?: boolean; hideYear?: boolean }) =>
      leaveSpanText(
        span,
        {
          date: (iso) => shortDates.date(iso, options),
          range: (start, end) => shortDates.range(start, end, options),
        },
        {
          day: (args) => t("span.day", args),
          range: (args) => t("span.range", args),
        },
      ),
    [t, shortDates],
  );
};
