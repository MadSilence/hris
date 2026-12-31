"use client";

import { PersonName } from "@/components/ui/PersonName";
import { Fragment, memo, useCallback, useEffect, useRef, useState, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Notification01Icon, UserIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { GroupBandLabel } from "@/components/ui/Grouping";
import { PersonAvatar } from "@/components/modules/attributeField/reading";
import { cn } from "@/lib/cn";
import { useShortDates } from "@/lib/date";
import { formatMinutes, type AttendanceLogDay, type AttendanceReportRow } from "@/models/attendance";
import { weeksOf, type WeekCells } from "@/components/modules/attendance/lib";
import { DayHeader } from "./DayHeader";
import { DayRow, weekHours } from "./DayRow";
import { useDayColumns } from "./useDayColumns";

/** `count`: how many the group has in the whole report, the pages not loaded yet included. */
export type GridGroup = { key: string; name: string | null; rows: AttendanceReportRow[]; count?: number };

type Props = {
  /** Every day of the period, in order — the header is drawn from them before any row arrives. */
  dates: string[];
  today: string;
  groups: GridGroup[];
  /** The band over the people in no group — the grouping names them ("No team", "No department"). */
  noGroupName?: string;
  variant: "hours" | "missing";
  isLoading: boolean;
  /** Another period (or search) is on its way: the rows stay, their totals shimmer until it arrives. */
  refreshing?: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  onOpen: (row: AttendanceReportRow) => void;
  /** A day with no hours, for a reader who may log for the person; without it such a day opens the row. */
  onLogDay?: (row: AttendanceReportRow, day: AttendanceLogDay) => void;
  /** The Missing hours tab: Remind per row, Remind all over the column. */
  onRemind?: (row: AttendanceReportRow) => void;
  onRemindAll?: () => void;
  reminding?: ReadonlySet<string>;
  empty?: ReactNode;
};

const PERSON_W = 230;
const TOTAL_W = 110;
const REMIND_W = 110;


/** A name or a total pinned while the days scroll under it; the cut edge of the days fades next to it. */
const PINNED = cn(
  "sticky z-10 flex shrink-0 items-center self-stretch bg-card group-hover:bg-subtle",
  "after:pointer-events-none after:absolute after:inset-y-0 after:w-6 after:from-card after:to-transparent after:opacity-0",
  "after:transition-opacity after:duration-(--duration-hover)",
);
const FADE_START = "group-data-[fade=start]/grid:after:opacity-100 group-data-[fade=both]/grid:after:opacity-100";
const FADE_END = "group-data-[fade=end]/grid:after:opacity-100 group-data-[fade=both]/grid:after:opacity-100";

const Totals: FC<{ row: AttendanceReportRow; variant: "hours" | "missing"; refreshing: boolean }> = ({ row, variant, refreshing }) => {
  const t = useTranslations("attendance");
  const { totals } = row;
  if (refreshing) {
    return (
      <div className="flex flex-col items-end gap-1.5" aria-busy>
        <span className="shimmer h-3.5 w-12 rounded-control" />
        <span className="shimmer h-3 w-14 rounded-control" />
      </div>
    );
  }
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

/** Memoised: the list grows by a page at a time, and drawing every earlier person's month again froze a long one for seconds. */
const Row = memo<{
  row: AttendanceReportRow;
  today: string;
  column: number;
  totalW: number;
  variant: "hours" | "missing";
  onOpen: (row: AttendanceReportRow) => void;
  onLogDay?: (row: AttendanceReportRow, day: AttendanceLogDay) => void;
  onRemind: (row: AttendanceReportRow) => void;
  reminding: boolean;
  refreshing: boolean;
}>(function Row({ row, today, column, totalW, variant, onOpen, onLogDay, onRemind, reminding, refreshing }) {
  const t = useTranslations("attendance");
  const dates = useShortDates();
  const name = [row.person.preferredName || row.person.firstName, row.person.lastName].filter(Boolean).join(" ")
    || row.person.email || "";
  const weeks = weeksOf(row.days ?? [], today);
  const missingLabel = (week: WeekCells) =>
    week.hasMissing ? (
      <span className="font-normal text-tertiary">
        {t.rich("grid.weekOf", {
          logged: formatMinutes(week.loggedMinutes),
          norm: formatMinutes(week.normMinutes),
          b: (chunks) => <span className="font-semibold text-status-pending-text">{chunks}</span>,
        })}
      </span>
    ) : null;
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
      <div role="rowheader" className={cn(PINNED, "left-0 gap-3 pr-3 after:left-full after:bg-linear-to-r", FADE_START)} style={{ width: PERSON_W }}>
        <PersonAvatar name={name} avatarUrl={row.person.avatarUrl} size="row" />
        <PersonName id={row.person.id} name={name} title={name} className="truncate text-body font-semibold text-primary" />
      </div>
      <div role="cell" className="shrink-0">
        <DayRow
          weeks={weeks}
          column={column}
          variant={variant}
          bandLabel={(cell) => cell.name ?? t("grid.timeOff")}
          bandTip={(cell) => t("grid.tip.dated", {
            days: dates.range(cell.days[0].date, cell.days[cell.days.length - 1].date, { weekday: true }),
            what: cell.name ?? t("grid.timeOff"),
          })}
          holidayTip={(run) => t("grid.tip.dated", { days: dates.range(run.from, run.to, { weekday: true }), what: run.names.join(", ") })}
          joinedLabel={(date) => t("grid.joined", { date: dates.date(date) })}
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
            if (day.missing && onLogDay) onLogDay(row, day);
            else onOpen(row);
          }}
          weekLabel={variant === "missing" ? missingLabel : weekHours}
        />
      </div>
      <div
        role="cell"
        className={cn(PINNED, "right-0 ml-auto justify-end gap-3 pl-3 after:right-full after:bg-linear-to-l", FADE_END)}
        style={{ width: totalW }}
      >
        <Totals row={row} variant={variant} refreshing={refreshing} />
        {variant === "missing" && (
          <span className="flex w-25 justify-end" onClick={(event) => event.stopPropagation()}>
            {row.remindedToday ? (
              <span className="text-label font-normal text-tertiary">{t("remind.remindedToday")}</span>
            ) : (
              <Button type="button" variant="secondary" size="sm" loading={reminding} onClick={() => onRemind(row)}>
                <Icon icon={Notification01Icon} size="sm" />
                {t("remind.remind")}
              </Button>
            )}
          </span>
        )}
      </div>
    </div>
  );
});

const SkeletonRows: FC<{ days: number; column: number }> = ({ days, column }) => (
  <>
    {Array.from({ length: 6 }, (_, i) => (
      <div key={i} className="flex h-16 items-center border-b border-divider">
        <div className="flex shrink-0 items-center gap-3" style={{ width: PERSON_W }}>
          <span className="shimmer size-7 rounded-pill" />
          <span className="shimmer h-3 w-32 rounded-control" />
        </div>
        <span className="shimmer h-6.5 rounded-control" style={{ width: days * column - 6 }} />
      </div>
    ))}
  </>
);

/**
 * People × the days of the pay period: a square a day, a band over leave and holidays, the hours of each week under
 * it, the period's total on the right. Names and totals stay in view while the days scroll sideways.
 */
export const AttendanceGrid: FC<Props> = ({
  dates, today, groups, noGroupName, variant, isLoading, refreshing = false, hasNextPage, isFetchingNextPage, onLoadMore, onOpen, onLogDay,
  onRemind, onRemindAll, reminding, empty,
}) => {
  const t = useTranslations("attendance");
  const sentinel = useRef<HTMLDivElement | null>(null);
  // Which groups are folded — for this visit only.
  const [folded, setFolded] = useState<ReadonlySet<string>>(new Set());
  const toggle = (key: string) =>
    setFolded((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  // The page hands new callbacks every render; the rows get ones that never change, so a drawn row stays drawn.
  const latest = useRef({ onOpen, onLogDay, onRemind });
  useEffect(() => {
    latest.current = { onOpen, onLogDay, onRemind };
  });
  const openRow = useCallback((row: AttendanceReportRow) => latest.current.onOpen(row), []);
  const logRowDay = useCallback((row: AttendanceReportRow, day: AttendanceLogDay) => latest.current.onLogDay?.(row, day), []);
  const remindRow = useCallback((row: AttendanceReportRow) => latest.current.onRemind?.(row), []);
  const totalW = variant === "missing" ? TOTAL_W + REMIND_W : TOTAL_W;
  const { box, column, fade } = useDayColumns<HTMLDivElement>(dates.length, PERSON_W + totalW);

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

  // The table fills the page down to the window's edge — `main`'s bottom margin is taken into the scroll box, so the
  // rows scroll under it instead of stopping above a white strip. Sized to its rows, the sideways scrollbar would take
  // a short list's height and add a vertical one.
  return (
    <div
      ref={box}
      role="table"
      data-fade={fade}
      className="group/grid @container -mb-(--page-padding-y) min-h-0 flex-1 overflow-auto pb-(--page-padding-y)"
    >
      <div className="w-fit min-w-full">
        <div role="row" className="sticky top-0 z-20 flex items-end border-b border-divider bg-card pb-2">
          <div
            role="columnheader"
            className={cn(PINNED, "left-0 items-end gap-1.5 pb-1 text-label text-tertiary after:left-full after:bg-linear-to-r", FADE_START)}
            style={{ width: PERSON_W }}
          >
            <Icon icon={UserIcon} size="sm" />
            {t("grid.person")}
          </div>
          <div className="shrink-0">
            <DayHeader dates={dates} today={today} column={column} months />
          </div>
          <div
            role="columnheader"
            className={cn(PINNED, "right-0 ml-auto items-end justify-end gap-3 pb-1 pl-3 after:right-full after:bg-linear-to-l", FADE_END)}
            style={{ width: totalW }}
          >
            {variant === "missing" && onRemindAll && !nothing ? (
              <Button type="button" variant="secondary" size="sm" onClick={onRemindAll}>
                <Icon icon={Notification01Icon} size="sm" />
                {t("remind.remindAll")}
              </Button>
            ) : (
              <span className="text-label text-tertiary">{t("grid.logged")}</span>
            )}
          </div>
        </div>
        {isLoading ? (
          <SkeletonRows days={dates.length} column={column} />
        ) : nothing ? (
          // Held to the visible width: centred on a grid wider than the box, the message is cut at its edge.
          <div className="sticky left-0 w-[100cqw] py-12">{empty}</div>
        ) : (
          groups.map((group) => (
            <Fragment key={group.key}>
              {grouped && (
                <div role="row" className="flex h-11 items-center border-b border-divider">
                  <button
                    type="button"
                    aria-expanded={!folded.has(group.key)}
                    onClick={() => toggle(group.key)}
                    className="sticky left-0 flex h-full items-center gap-2 rounded-control text-left outline-none focus-visible:shadow-focus"
                  >
                    <GroupBandLabel
                      title={group.name ?? noGroupName ?? t("grid.noTeam")}
                      count={group.count ?? group.rows.length}
                      collapsed={folded.has(group.key)}
                    />
                  </button>
                </div>
              )}
              {(grouped && folded.has(group.key) ? [] : group.rows).map((row) => (
                <Row
                  key={`${group.key}-${row.person.id}`}
                  row={row}
                  today={today}
                  column={column}
                  totalW={totalW}
                  variant={variant}
                  onOpen={openRow}
                  onLogDay={onLogDay ? logRowDay : undefined}
                  onRemind={remindRow}
                  reminding={reminding?.has(row.person.id) ?? false}
                  refreshing={refreshing}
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
