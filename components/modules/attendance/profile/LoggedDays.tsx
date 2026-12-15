"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { useShortDates } from "@/lib/date";
import { formatMinutes, type AttendanceLogDay } from "@/models/attendance";

/**
 * Everybody other than the person who logged time on the day, once each, in the order they first appear. A writer
 * since deleted has no name and is still somebody else.
 */
export const othersWhoLogged = (day: AttendanceLogDay, unknown: string): string[] => {
  const names = new Map<string, string>();
  for (const entry of day.entries) {
    const by = entry.loggedBy;
    if (!by || by.id === entry.userId || names.has(by.id)) continue;
    names.set(by.id, by.fullName ?? unknown);
  }
  return [...new Set(names.values())];
};

/** Every logged day of the period, newest first: the day, its hours (overtime beside them), its notes. */
export const LoggedDays: FC<{
  days: AttendanceLogDay[];
  /** The day open in the card: its row stays marked. */
  open: string | null;
  onOpen: (day: AttendanceLogDay) => void;
}> = ({ days, open, onOpen }) => {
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
          const marked = day.date === open;
          const others = othersWhoLogged(day, t("log.loggedByUnknown"));
          return (
            <button
              key={day.date}
              type="button"
              role="row"
              aria-current={marked || undefined}
              className={cn(
                "grid h-11 grid-cols-[150px_140px_1fr] items-center text-left text-body",
                // Marked, the row stands out of the list's edge, so its text does not move.
                marked ? "-mx-3 rounded-control border border-field bg-subtle px-3" : "border-b border-divider hover:bg-subtle",
              )}
              onClick={() => onOpen(day)}
            >
              <span role="cell" className={cn("font-medium", marked ? "text-accent-text" : "text-primary")}>
                {dates.date(day.date, { weekday: true })}
              </span>
              <span role="cell" className="font-medium tabular-nums text-primary">
                {formatMinutes(day.loggedMinutes)}
                {day.overtimeMinutes > 0 && (
                  <span className="ml-2 text-accent-text">+{formatMinutes(day.overtimeMinutes)}</span>
                )}
              </span>
              <span role="cell" className="truncate text-secondary">
                {notes.length ? notes.join(" · ") : "—"}
                {others.length > 0 && (
                  <span className="ml-4 text-tertiary">{t("log.loggedBy", { name: others.join(", ") })}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
