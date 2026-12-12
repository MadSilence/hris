"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { useShortDates } from "@/lib/date";
import { formatMinutes, type AttendanceLogDay } from "@/models/attendance";

/** Every logged day of the period, newest first: the day, its hours (overtime beside them), its notes. */
export const LoggedDays: FC<{ days: AttendanceLogDay[]; onOpen: (day: AttendanceLogDay) => void }> = ({ days, onOpen }) => {
  const t = useTranslations("attendance");
  const dates = useShortDates();
  const logged = days.filter((d) => d.loggedMinutes > 0).slice().reverse();
  if (logged.length === 0) return null;
  return (
    // Inset like the strip's card above it, so the list lines up with the days and not with the card's border.
    <section className="flex flex-col gap-3 px-5">
      <h3 className="text-card-title text-primary">{t("tab.list.title")}</h3>
      <div role="table" className="flex flex-col">
        <div role="row" className="grid grid-cols-[150px_140px_1fr] border-b border-divider pb-2 text-hint font-medium text-tertiary">
          <span role="columnheader">{t("tab.list.day")}</span>
          <span role="columnheader">{t("tab.list.hours")}</span>
          <span role="columnheader">{t("tab.list.note")}</span>
        </div>
        {logged.map((day) => {
          const notes = day.entries.map((e) => e.description).filter((d): d is string => Boolean(d));
          return (
            <button
              key={day.date}
              type="button"
              role="row"
              className="grid h-11 grid-cols-[150px_140px_1fr] items-center border-b border-divider text-left text-body hover:bg-subtle"
              onClick={() => onOpen(day)}
            >
              <span role="cell" className="font-medium text-primary">{dates.date(day.date, { weekday: true })}</span>
              <span role="cell" className="font-medium tabular-nums text-primary">
                {formatMinutes(day.loggedMinutes)}
                {day.overtimeMinutes > 0 && (
                  <span className="ml-2 text-accent-text">+{formatMinutes(day.overtimeMinutes)}</span>
                )}
              </span>
              <span role="cell" className="truncate text-secondary">{notes.length ? notes.join(" · ") : "—"}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
