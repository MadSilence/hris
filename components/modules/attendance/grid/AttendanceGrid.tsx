"use client";

import { Fragment, useEffect, useRef, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { UserIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { PersonAvatar } from "@/components/modules/organization/components/PeopleTable/PeopleCell";
import { cn } from "@/lib/cn";
import { useShortDates } from "@/lib/date";
import { formatMinutes, type AttendanceLogDay, type AttendanceReportRow } from "@/models/attendance";
import { weeksOf, type WeekCells } from "@/components/modules/attendance/lib";
import { DayHeader } from "./DayHeader";
import { COLUMN, DayRow, weekHours } from "./DayRow";

export type GridGroup = { key: string; name: string | null; rows: AttendanceReportRow[] };

type Props = {
  /** Every day of the period, in order — the header is drawn from them before any row arrives. */
  dates: string[];
  today: string;
  groups: GridGroup[];
  variant: "hours" | "missing";
  isLoading: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  onOpen: (row: AttendanceReportRow) => void;
  /** A day with no hours, for a reader who may log for the person; without it such a day opens the row. */
  onLogDay?: (row: AttendanceReportRow, day: AttendanceLogDay) => void;
  canLogFor?: (row: AttendanceReportRow) => boolean;
  /** The Missing hours tab: Remind per row, Remind all over the column. */
  onRemind?: (row: AttendanceReportRow) => void;
  onRemindAll?: () => void;
  reminding?: ReadonlySet<string>;
  empty?: ReactNode;
};

const PERSON_W = 230;
const TOTAL_W = 150;

const Totals: FC<{ row: AttendanceReportRow; variant: "hours" | "missing" }> = ({ row, variant }) => {
  const t = useTranslations("attendance");
  const { totals } = row;
  const missing = totals.missingDays ?? 0;
  return (
    <div className="flex flex-col items-end">
      <span className="text-body font-semibold tabular-nums text-primary">{formatMinutes(totals.loggedMinutes)}</span>
      <span className="text-hint font-medium tabular-nums">
        {variant === "hours" && missing > 0 ? (
          <span className="text-status-pending-text">{t("grid.missing", { count: missing })}</span>
        ) : totals.overtimeMinutes > 0 && variant === "hours" ? (
          <span className="text-accent-text">+{formatMinutes(totals.overtimeMinutes)}</span>
        ) : (
          <span className="text-tertiary">{t("tab.summary.of", { time: formatMinutes(totals.expectedMinutes) })}</span>
        )}
      </span>
    </div>
  );
};

const Row: FC<{
  row: AttendanceReportRow;
  today: string;
  variant: "hours" | "missing";
  onOpen: (row: AttendanceReportRow) => void;
  onLogDay?: (day: AttendanceLogDay) => void;
  onRemind?: () => void;
  reminding: boolean;
}> = ({ row, today, variant, onOpen, onLogDay, onRemind, reminding }) => {
  const t = useTranslations("attendance");
  const dates = useShortDates();
  const name = [row.person.preferredName || row.person.firstName, row.person.lastName].filter(Boolean).join(" ")
    || row.person.email || "";
  const weeks = weeksOf(row.days ?? [], today);
  const missingLabel = (week: WeekCells) =>
    week.hasMissing ? t("grid.weekOf", { logged: formatMinutes(week.loggedMinutes), norm: formatMinutes(week.normMinutes) }) : null;
  // The pinned cells stretch to the row's full height: shorter, the days scrolled under them show above and below.
  return (
    <div
      role="row"
      tabIndex={0}
      className="group flex h-16 cursor-pointer items-center border-b border-divider hover:bg-subtle focus-visible:bg-subtle focus-visible:outline-none"
      onClick={() => onOpen(row)}
      onKeyDown={(event) => {
        // Enter on a day or on Remind belongs to that button, not to the row around it.
        if (event.key === "Enter" && event.target === event.currentTarget) onOpen(row);
      }}
    >
      <div role="rowheader" className="sticky left-0 z-10 flex shrink-0 items-center gap-3 self-stretch bg-card pr-3 group-hover:bg-subtle" style={{ width: PERSON_W }}>
        <PersonAvatar name={name} avatarUrl={row.person.avatarUrl} size="row" />
        <span className="truncate text-body font-medium text-primary" title={name}>{name}</span>
      </div>
      <div role="cell" className="shrink-0 pt-5">
        <DayRow
          weeks={weeks}
          variant={variant}
          bandLabel={(cell) => cell.name ?? (cell.holiday ? t("grid.holiday") : t("grid.timeOff"))}
          dayName={(day) => dates.date(day.date, { weekday: true })}
          tip={(day) => {
            const when = dates.date(day.date, { weekday: true });
            if (day.loggedMinutes > 0) {
              return (
                <span>
                  {t("grid.tip.loggedDay", { day: when, time: formatMinutes(day.loggedMinutes) })}
                  {day.overtimeMinutes > 0 && ` · +${formatMinutes(day.overtimeMinutes)}`}
                </span>
              );
            }
            if (day.missing) return onLogDay ? t("grid.tip.noHoursLog", { day: when }) : t("grid.tip.noHoursDay", { day: when });
            return null;
          }}
          onDayClick={(day) => {
            if (day.missing && onLogDay) onLogDay(day);
            else onOpen(row);
          }}
          weekLabel={variant === "missing" ? missingLabel : weekHours}
        />
      </div>
      <div
        role="cell"
        className="sticky right-0 ml-auto flex shrink-0 items-center justify-end gap-3 self-stretch bg-card pl-3 group-hover:bg-subtle"
        style={{ width: variant === "missing" ? TOTAL_W + 110 : TOTAL_W }}
      >
        <Totals row={row} variant={variant} />
        {variant === "missing" && (
          <span className="flex w-25 justify-end" onClick={(event) => event.stopPropagation()}>
            {row.remindedToday ? (
              <span className="text-label font-normal text-tertiary">{t("remind.remindedToday")}</span>
            ) : (
              <Button type="button" variant="secondary" size="sm" loading={reminding} onClick={onRemind}>
                {t("remind.remind")}
              </Button>
            )}
          </span>
        )}
      </div>
    </div>
  );
};

const SkeletonRows: FC<{ days: number }> = ({ days }) => (
  <>
    {Array.from({ length: 6 }, (_, i) => (
      <div key={i} className="flex h-16 items-center border-b border-divider">
        <div className="flex shrink-0 items-center gap-3" style={{ width: PERSON_W }}>
          <span className="shimmer size-7 rounded-pill" />
          <span className="shimmer h-3 w-32 rounded-control" />
        </div>
        <span className="shimmer h-6 rounded-control" style={{ width: days * COLUMN - 6 }} />
      </div>
    ))}
  </>
);

/**
 * People × the days of the pay period: a square a day, a band over leave and holidays, the hours of each week under
 * it, the period's total on the right. Names and totals stay in view while the days scroll sideways.
 */
export const AttendanceGrid: FC<Props> = ({
  dates, today, groups, variant, isLoading, hasNextPage, isFetchingNextPage, onLoadMore, onOpen, onLogDay, canLogFor,
  onRemind, onRemindAll, reminding, empty,
}) => {
  const t = useTranslations("attendance");
  const sentinel = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = sentinel.current;
    if (!node || !hasNextPage) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting) && !isFetchingNextPage) onLoadMore();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, onLoadMore]);

  const nothing = !isLoading && groups.every((g) => g.rows.length === 0);
  const grouped = groups.length > 1 || (groups[0] && groups[0].key !== "all");

  // The table fills the page: sized to its rows, the sideways scrollbar would take a short list's height and add a
  // vertical one.
  return (
    <div role="table" className="min-h-0 flex-1 overflow-auto">
      <div className="w-fit min-w-full">
        <div role="row" className="sticky top-0 z-20 flex items-end border-b border-divider bg-card pb-2">
          <div role="columnheader" className="sticky left-0 z-10 flex shrink-0 items-end gap-1.5 self-stretch bg-card pb-1 text-label text-tertiary" style={{ width: PERSON_W }}>
            <Icon icon={UserIcon} size="sm" />
            {t("grid.person")}
          </div>
          <div className="shrink-0">
            <DayHeader dates={dates} today={today} months />
          </div>
          <div
            role="columnheader"
            className="sticky right-0 ml-auto flex shrink-0 items-end justify-end self-stretch bg-card pb-1 pl-3"
            style={{ width: variant === "missing" ? TOTAL_W + 110 : TOTAL_W }}
          >
            {variant === "missing" && onRemindAll && !nothing && (
              <Button type="button" variant="ghost" size="sm" className="text-accent-text" onClick={onRemindAll}>
                {t("remind.remindAll")}
              </Button>
            )}
          </div>
        </div>
        {isLoading ? (
          <SkeletonRows days={dates.length} />
        ) : nothing ? (
          <div className="py-12">{empty}</div>
        ) : (
          groups.map((group) => (
            <Fragment key={group.key}>
              {grouped && (
                <div className="sticky left-0 flex h-10 items-end border-b border-divider pb-2">
                  <span className="text-label font-semibold text-primary">{group.name ?? t("grid.noTeam")}</span>
                  <span className="ml-2 text-label font-normal text-tertiary">{group.rows.length}</span>
                </div>
              )}
              {group.rows.map((row) => (
                <Row
                  key={`${group.key}-${row.person.id}`}
                  row={row}
                  today={today}
                  variant={variant}
                  onOpen={onOpen}
                  onLogDay={onLogDay && (canLogFor?.(row) ?? true) ? (day) => onLogDay(row, day) : undefined}
                  onRemind={onRemind ? () => onRemind(row) : undefined}
                  reminding={reminding?.has(row.person.id) ?? false}
                />
              ))}
            </Fragment>
          ))
        )}
        {hasNextPage && (
          <div ref={sentinel} className={cn("py-3 text-center text-body text-tertiary", !isFetchingNextPage && "invisible")}>
            {t("grid.loadingMore")}
          </div>
        )}
      </div>
    </div>
  );
};
