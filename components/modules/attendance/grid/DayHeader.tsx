"use client";

import type { FC } from "react";
import { isoToDate, useDisplayLocale } from "@/lib/date";
import { cn } from "@/lib/cn";
import { useIsNonWorking } from "@/components/providers/CompanyDataProvider/useIsNonWorking";

type Props = {
  dates: string[];
  today: string;
  /** One day's width, the same as the rows' under it. */
  column: number;
  /** Month names over their own days — the page draws them, the strip does not. */
  months?: boolean;
};

/** The days of a period as columns: the month over its days, the weekday's letter, the day's number; today circled. */
export const DayHeader: FC<Props> = ({ dates, today, column, months = false }) => {
  const locale = useDisplayLocale();
  const isNonWorking = useIsNonWorking();
  const letter = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  const monthName = new Intl.DateTimeFormat(locale, { month: "long" });

  const runs: { month: string; year: number; count: number }[] = [];
  for (const iso of dates) {
    const date = isoToDate(iso);
    const key = monthName.format(date);
    const last = runs[runs.length - 1];
    if (last && last.month === key && last.year === date.getFullYear()) last.count += 1;
    else runs.push({ month: key, year: date.getFullYear(), count: 1 });
  }

  return (
    <div className="flex flex-col gap-1">
      {months && (
        <div className="flex">
          {runs.map((run, index) => (
            <div
              key={`${run.month}-${run.year}`}
              className={cn("truncate pb-1 text-body font-semibold text-primary", index > 0 && "border-l border-divider pl-2")}
              style={{ width: run.count * column }}
            >
              {run.month} <span className="font-normal text-tertiary">{run.year}</span>
            </div>
          ))}
        </div>
      )}
      <div className="flex">
        {dates.map((iso) => {
          const date = isoToDate(iso);
          const isToday = iso === today;
          const dayOff = isNonWorking(date);
          return (
            <div key={iso} className="flex flex-col items-center gap-0.5" style={{ width: column }}>
              <span className={cn("text-micro", isToday ? "text-accent-text" : "text-tertiary")}>{letter.format(date)}</span>
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-pill text-hint tabular-nums",
                  isToday ? "bg-accent font-semibold text-on-accent" : dayOff ? "font-medium text-disabled" : "font-medium text-primary",
                )}
              >
                {date.getDate()}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
