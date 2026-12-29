"use client";

import { FC, KeyboardEvent, PointerEvent, ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft01Icon, ArrowRight01Icon, Clock01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { cn } from "@/lib/cn";
import { dateToISO, isoToDate, partsToISO, useShortDates, useWeekStartsOn, localToday } from "@/lib/date";
import { leaveClasses } from "@/lib/theme/leave";
import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";
import type { TimeOffPolicy, TimeOffRequest } from "@/models/timeOff";
import { MONTH_KEYS, WEEKDAY_KEYS } from "@/components/modules/calendar/lib/dateRange";
import { dayMovedByKey } from "@/components/modules/calendar/lib/dayKeys";
import { useDayLabel } from "@/components/modules/calendar/hooks/useDayLabel";
import { useRovingDay } from "@/components/modules/calendar/hooks/useRovingDay";
import { backOn, inRange, monthWeeks, type DayRange, type MonthCell } from "@/components/modules/timeOff/lib/leaveDays";
import { balanceUnit, lengthOf, unitOf } from "@/components/modules/timeOff/lib/leaveWords";
import { TimeOffRequestCard } from "./TimeOffRequestCard";
import { backAfter, halfColumns, isPartDayLeave } from "@/components/modules/timeOff/lib/dayParts";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";

/** Leave the calendar draws: approved as a fill, waiting as a dashed edge. */
const SHOWN = new Set<string>([TimeOffRequestStatus.Approved, TimeOffRequestStatus.Pending, TimeOffRequestStatus.CancellationPending]);
/** Two lanes under the day's number, a holiday's name taking the first; a third thing turns the second into "+N more". */
const LANES = 2;
/** The height of a row and of its bars: a low window gets thinner ones, so a day still fits two things. */
const LANE_SIZES = cn(
  "[--bar:26px] [--lane-step:30px] [--lane-top:43px]",
  "@min-[700px]/page:[@media(max-height:999px)]:[--bar:21px] @min-[700px]/page:[@media(max-height:999px)]:[--lane-step:23px] @min-[700px]/page:[@media(max-height:999px)]:[--lane-top:28px]",
);
const laneTop = (lane: number) => `calc(var(--lane-top) + ${lane} * var(--lane-step))`;

type Segment = {
  key: string;
  request: TimeOffRequest;
  startCol: number;
  endCol: number;
  /** Runs on from the previous week row: a square start. */
  fromLeft: boolean;
  /** Runs on into the next week row: a square end. */
  toRight: boolean;
  /** Runs past the month's grid: faded out at that edge. */
  fadeLeft: boolean;
  fadeRight: boolean;
  lane: number;
  /**
   * Where the pill sits in half days of the row, `from` inclusive, `to` exclusive: a first half
   * off is the left half of its cell, a leave from a second half starts mid-day. Whole at a cut — the row's edge, or
   * the gap left for "+N more".
   */
  halves: { from: number; to: number };
};

/** One week row's pills: clipped to the row, packed into lanes under the holidays, the second lane cut around crowded days. */
export const layoutWeek = (
  week: MonthCell[],
  requests: TimeOffRequest[],
  first: boolean,
  last: boolean,
  holidays: ReadonlySet<string> = new Set(),
): { segments: Segment[]; more: { col: number; count: number }[] } => {
  const from = week[0].iso;
  const to = week[6].iso;
  const colOf = (iso: string) => week.findIndex((c) => c.iso === iso);
  const raw = requests
    .filter((r) => r.startDate <= to && r.endDate >= from)
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || b.endDate.localeCompare(a.endDate))
    .map((r) => ({
      request: r,
      startCol: r.startDate < from ? 0 : colOf(r.startDate),
      endCol: r.endDate > to ? 6 : colOf(r.endDate),
      fromLeft: r.startDate < from,
      toRight: r.endDate > to,
    }))
    .map((s) => ({
      ...s,
      halves: halfColumns(s.startCol, s.endCol, s.request, { startIsEdge: !s.fromLeft, endIsEdge: !s.toRight }),
    }));

  // Packed by half days: a first half and a second half on one day share a lane.
  const lanes: boolean[][] = [week.flatMap((c) => [holidays.has(c.iso), holidays.has(c.iso)])];
  const laid = raw.map((s) => {
    const { from: start, to: end } = s.halves;
    let lane = lanes.findIndex((taken) => !taken.slice(start, end).some(Boolean));
    if (lane === -1) lane = lanes.push(Array.from({ length: 14 }, () => false)) - 1;
    lanes[lane].fill(true, start, end);
    return { ...s, lane };
  });

  const onDay = week.map((_, col) => laid.filter((s) => s.startCol <= col && s.endCol >= col));
  const overflow = onDay.map((day) => day.some((s) => s.lane >= LANES));

  const segments: Segment[] = [];
  for (const s of laid) {
    if (s.lane >= LANES) continue;
    // The first lane stays whole; the second gives way to "+N more" on a crowded day, in pieces around it.
    let start = -1;
    for (let col = s.startCol; col <= s.endCol + 1; col++) {
      const free = col <= s.endCol && !(s.lane === LANES - 1 && overflow[col]);
      if (free && start === -1) start = col;
      if (!free && start !== -1) {
        const end = col - 1;
        const whole = halfColumns(start, end, {}, { startIsEdge: false, endIsEdge: false });
        segments.push({
          key: `${s.request.id}:${start}`,
          request: s.request,
          startCol: start,
          endCol: end,
          fromLeft: start === s.startCol && s.fromLeft,
          toRight: end === s.endCol && s.toRight,
          fadeLeft: first && start === s.startCol && s.fromLeft,
          fadeRight: last && end === s.endCol && s.toRight,
          lane: s.lane,
          halves: {
            from: start === s.startCol ? s.halves.from : whole.from,
            to: end === s.endCol ? s.halves.to : whole.to,
          },
        });
        start = -1;
      }
    }
  }
  const more = onDay.flatMap((day, col) =>
    overflow[col] ? [{ col, count: day.filter((s) => s.lane >= LANES - 1).length }] : [],
  );
  return { segments, more };
};

/** Days being picked: a pointer's pick ends on its release, a keyboard's on a second Enter or Space. */
type Pick = { anchor: string; hover: string; by: "pointer" | "keyboard" };

const rangeOfPick = ({ anchor, hover }: Pick): DayRange =>
  anchor <= hover ? { start: anchor, end: hover } : { start: hover, end: anchor };

type Props = {
  requests: TimeOffRequest[];
  policyMap: Map<string, TimeOffPolicy>;
  /** The person's holidays and company days off by day, with their names. */
  holidays: Map<string, string[]>;
  isNonWorking: (d: Date) => boolean;
  /** Ids of the requests waiting on the reader. */
  awaitingIds: ReadonlySet<string>;
  /** Picking days by click or drag; absent when the person has no policy to request on. */
  onPick?: (start: string, end: string) => void;
  onOpenRequest: (requestId: string, options?: { decline?: boolean }) => void;
  /** Stays under the weeks, however many the month has. */
  footer?: ReactNode;
};

/**
 * The person's month on the profile's Time off tab: no card frame, only its grid. Leave is a pill in the policy's
 * colour with no tooltip; a click opens the card under it. Clicking a day or dragging across several opens the request
 * window with those days; from the keyboard, the arrows move between days and Enter or Space starts and ends the pick.
 */
export const TimeOffMonth: FC<Props> = ({ requests, policyMap, holidays, isNonWorking, awaitingIds, onPick, onOpenRequest, footer }) => {
  const t = useTranslations("leave");
  const tCalendar = useTranslations("calendar");
  const tCommon = useTranslations("common");
  const shortDates = useShortDates();
  const weekStartsOn = useWeekStartsOn();
  const today = useMemo(() => localToday(), []);
  const todayISO = useMemo(() => dateToISO(today), [today]);
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const weeks = useMemo(() => monthWeeks(cursor.year, cursor.month, weekStartsOn), [cursor, weekStartsOn]);
  const gridEnd = weeks[weeks.length - 1][6].iso;
  const gridStart = weeks[0][0].iso;
  const shown = useMemo(() => requests.filter((r) => SHOWN.has(r.status)), [requests]);
  const [openKey, setOpenKey] = useState<string | null>(null);

  const [pick, setPick] = useState<Pick | null>(null);
  const band = pick ? rangeOfPick(pick) : null;
  const finishPick = useCallback(
    (done: Pick) => {
      const { start, end } = rangeOfPick(done);
      setPick(null);
      onPick?.(start, end);
    },
    [onPick],
  );
  useEffect(() => {
    // A click elsewhere must not commit a keyboard's pick.
    if (pick?.by !== "pointer") return;
    const finish = () => finishPick(pick);
    window.addEventListener("pointerup", finish);
    return () => window.removeEventListener("pointerup", finish);
  }, [pick, finishPick]);

  const labelOfDay = useDayLabel();
  const { gridRef, tabStop, setFocusedDay, moveFocusTo } = useRovingDay(
    partsToISO(cursor.year, cursor.month, 1).slice(0, 7),
    [todayISO],
  );
  const onDayKeyDown = (e: KeyboardEvent, iso: string) => {
    const target = dayMovedByKey(e.key, iso, weekStartsOn);
    if (target) {
      e.preventDefault();
      const to = isoToDate(target);
      setCursor({ year: to.getFullYear(), month: to.getMonth() });
      moveFocusTo(target);
      setPick((p) => {
        if (p) return p.by === "keyboard" ? { ...p, hover: target } : p;
        return e.shiftKey ? { anchor: iso, hover: target, by: "keyboard" } : null;
      });
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!pick) setPick({ anchor: iso, hover: iso, by: "keyboard" });
      else if (pick.by === "keyboard") finishPick({ ...pick, hover: iso });
    } else if (e.key === "Escape" && pick) {
      e.preventDefault();
      e.stopPropagation();
      setPick(null);
    }
  };

  const step = (by: -1 | 1) =>
    setCursor((c) => {
      const d = new Date(c.year, c.month + by, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const holidaySet = useMemo(() => new Set(holidays.keys()), [holidays]);
  // A leave ending on a first half is back the same day.
  const backDate = (r: TimeOffRequest) =>
    shortDates.date(backAfter(spanOf(r), (endISO) => backOn(endISO, isNonWorking, holidaySet)), { weekday: true });
  const pillText = (r: TimeOffRequest) => {
    const policy = policyMap.get(r.policyId);
    const tail = r.startDate < gridStart || r.endDate > gridEnd
      ? t("month.pillBack", { date: backDate(r) })
      : t("month.pillLength", { length: lengthOf(t, r.requestedAmount, balanceUnit(unitOf(policy))) });
    return { name: policy?.name ?? tCalendar("balances.fallbackName"), tail };
  };

  const card = (r: TimeOffRequest) => (
    <TimeOffRequestCard
      request={r}
      policy={policyMap.get(r.policyId)}
      backDate={isPartDayLeave(spanOf(r)) ? null : backDate(r)}
      awaitingYou={awaitingIds.has(r.id)}
      onOpenFull={() => { setOpenKey(null); onOpenRequest(r.id); }}
      onDecline={() => { setOpenKey(null); onOpenRequest(r.id, { decline: true }); }}
      onDone={() => setOpenKey(null)}
    />
  );

  const monthTitle = tCalendar("period.month", {
    month: tCalendar(`months.long.${MONTH_KEYS[cursor.month]}`),
    year: String(cursor.year),
  });

  return (
    <div className="flex min-w-0 flex-col @min-[700px]/page:h-full @min-[700px]/page:min-h-0">
      <div className="flex h-8 items-center gap-1">
        <Button type="button" variant="ghost" size="icon-sm" aria-label={t("month.previous")} onClick={() => step(-1)}
                className="text-secondary">
          <Icon icon={ArrowLeft01Icon} size="sm" />
        </Button>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={t("month.next")} onClick={() => step(1)}
                className="text-secondary">
          <Icon icon={ArrowRight01Icon} size="sm" />
        </Button>
        <h2 className="ml-2 font-heading text-section-title text-primary">
          {monthTitle}
        </h2>
        <Button type="button" variant="secondary" size="sm" className="ml-auto"
                onClick={() => setCursor({ year: today.getFullYear(), month: today.getMonth() })}>
          {tCommon("values.today")}
        </Button>
      </div>

      <div className="mt-2 grid grid-cols-7">
        {Array.from({ length: 7 }, (_, i) => WEEKDAY_KEYS[(weekStartsOn + i) % 7]).map((d) => (
          <span key={d} className="pb-2 pl-2.5 text-hint font-medium text-tertiary">{tCalendar(`weekdays.short.${d}`)}</span>
        ))}
      </div>

      {/* Beside the card the weeks give up height before they scroll, but never so much that two bars do not fit. */}
      <div
        ref={gridRef}
        {...(onPick ? { role: "grid", "aria-label": monthTitle } : {})}
        className={cn("flex flex-col border border-divider @min-[700px]/page:min-h-0 @min-[700px]/page:overflow-y-auto", LANE_SIZES)}
      >
        {weeks.map((week, w) => {
          const { segments, more } = layoutWeek(week, shown, w === 0, w === weeks.length - 1, holidaySet);
          const weekBand = band ? bandIn(week, band) : null;
          return (
            <div key={week[0].iso} role={onPick ? "row" : undefined} className="relative grid h-26 min-h-26 grid-cols-7 @min-[700px]/page:[@media(max-height:999px)]:min-h-[78px]">
              {week.map((c, col) => {
                const names = holidays.get(c.iso);
                const off = isNonWorking(isoToDate(c.iso));
                const isToday = c.iso === todayISO;
                const bandEnd = band !== null && (c.iso === band.start || c.iso === band.end);
                return (
                  <div
                    key={c.iso}
                    data-day={c.iso}
                    {...(onPick
                      ? {
                          role: "gridcell",
                          tabIndex: c.iso === tabStop ? 0 : -1,
                          "aria-selected": inRange(c.iso, band),
                          "aria-current": isToday ? ("date" as const) : undefined,
                          "aria-label": labelOfDay(c.iso, [
                            ...(names ?? []),
                            ...shown.filter((r) => r.startDate <= c.iso && r.endDate >= c.iso).map((r) => pillText(r).name),
                          ]),
                          onKeyDown: (e: KeyboardEvent) => onDayKeyDown(e, c.iso),
                          onFocus: () => setFocusedDay(c.iso),
                          onPointerDown: (e: PointerEvent) => {
                            e.preventDefault();
                            setFocusedDay(c.iso);
                            setPick({ anchor: c.iso, hover: c.iso, by: "pointer" });
                          },
                          onPointerEnter: () => setPick((p) => (p?.by === "pointer" ? { ...p, hover: c.iso } : p)),
                        }
                      : {})}
                    className={cn(
                      "flex min-w-0 flex-col gap-[11px] px-2.5 py-2 @min-[700px]/page:[@media(max-height:999px)]:gap-px @min-[700px]/page:[@media(max-height:999px)]:py-[3px]",
                      col < 6 && "border-r border-divider",
                      w < weeks.length - 1 && "border-b border-divider",
                      names ? "bg-accent/9" : off ? "bg-subtle" : "",
                      onPick && "cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                    )}
                  >
                    <span
                      className={cn(
                        "relative z-10 inline-flex size-6 shrink-0 items-center justify-center rounded-pill text-label tabular-nums",
                        isToday
                          ? "bg-accent font-semibold text-on-accent"
                          : bandEnd
                            ? "bg-accent-muted text-accent-text"
                            : c.inMonth ? "text-secondary" : onPick ? "text-tertiary" : "text-disabled",
                      )}
                    >
                      {c.day}
                    </span>
                    {names ? (
                      <span className="flex h-(--bar) shrink-0 items-center pl-1 text-hint font-medium text-accent-text">
                        <span className="truncate">{names.join(", ")}</span>
                      </span>
                    ) : null}
                  </div>
                );
              })}

              {weekBand ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-1 rounded-popover border border-accent/22 bg-accent/4"
                  style={{ left: `calc(${weekBand.start} * 100% / 7 + 4px)`, width: `calc(${weekBand.len} * 100% / 7 - 8px)` }}
                />
              ) : null}

              {segments.map((s) => {
                const r = s.request;
                const leave = leaveClasses(policyMap.get(r.policyId)?.color);
                const waiting = r.status !== TimeOffRequestStatus.Approved;
                const text = pillText(r);
                const key = `${s.key}:${w}`;
                const fade = s.fadeLeft || s.fadeRight;
                return (
                  <Popover key={key} open={openKey === key} onOpenChange={(open) => setOpenKey(open ? key : null)}>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        className={cn(
                          "absolute z-20 flex h-(--bar) items-center gap-1.5 overflow-hidden px-2.5 text-left text-hint whitespace-nowrap",
                          waiting ? leave.pending : leave.approved,
                          s.fromLeft ? "border-l-0" : "rounded-l-pill",
                          s.toRight ? "border-r-0" : "rounded-r-pill",
                        )}
                        style={{
                          top: laneTop(s.lane),
                          left: `calc(${s.halves.from / 2} * 100% / 7 + ${s.fromLeft ? 0 : 6}px)`,
                          width: `calc(${(s.halves.to - s.halves.from) / 2} * 100% / 7 - ${(s.fromLeft ? 0 : 6) + (s.toRight ? 0 : 6)}px)`,
                          ...(fade
                            ? {
                                maskImage: `linear-gradient(to ${s.fadeRight ? "right" : "left"}, black calc(100% - 40px), transparent)`,
                              }
                            : {}),
                        }}
                      >
                        {waiting ? <Icon icon={Clock01Icon} size="sm" className="size-3.5 shrink-0" /> : null}
                        <span className="truncate font-medium">
                          {text.name} <span className="font-normal">{text.tail}</span>
                        </span>
                      </button>
                    </PopoverTrigger>
                    <PopoverContent side="bottom" align="center" sideOffset={6} className="w-auto p-4">
                      {card(r)}
                    </PopoverContent>
                  </Popover>
                );
              })}

              {more.map((m) => {
                const moreKey = ["more", w, m.col].join(":");
                return (
                <MoreOnDay
                  key={moreKey}
                  day={week[m.col]}
                  week={week}
                  col={m.col}
                  count={m.count}
                  requests={shown.filter((r) => r.startDate <= week[m.col].iso && r.endDate >= week[m.col].iso)}
                  policyMap={policyMap}
                  open={openKey === moreKey}
                  onOpenChange={(open) => setOpenKey(open ? moreKey : null)}
                  renderCard={card}
                />
                );
              })}
            </div>
          );
        })}
      </div>
      {footer}
    </div>
  );
};

/** The columns a range covers in one week row. */
const bandIn = (week: MonthCell[], range: DayRange): { start: number; len: number } | null => {
  const cols = week.map((c, i) => (inRange(c.iso, range) ? i : -1)).filter((i) => i >= 0);
  return cols.length ? { start: cols[0], len: cols[cols.length - 1] - cols[0] + 1 } : null;
};

/** "+3 more" on a crowded day and the list it opens: a row per request, each opening the usual card in its place. */
const MoreOnDay: FC<{
  day: MonthCell;
  week: MonthCell[];
  col: number;
  count: number;
  requests: TimeOffRequest[];
  policyMap: Map<string, TimeOffPolicy>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  renderCard: (r: TimeOffRequest) => ReactNode;
}> = ({ day, week, col, count, requests, policyMap, open, onOpenChange, renderCard }) => {
  const t = useTranslations("leave");
  const tCalendar = useTranslations("calendar");
  const shortDates = useShortDates();
  const spanText = useLeaveSpanText();
  const [picked, setPicked] = useState<TimeOffRequest | null>(null);
  useEffect(() => { if (!open) setPicked(null); }, [open]);

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute z-20 flex h-(--bar) items-center rounded-pill bg-mist px-2.5 text-hint font-medium text-secondary hover:bg-divider"
          style={{
            top: laneTop(LANES - 1),
            left: `calc(${col} * 100% / 7 + 6px)`,
            width: `calc(100% / 7 - 12px)`,
          }}
        >
          {t("month.more", { count })}
        </button>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="start" sideOffset={6} className={cn("p-4", picked ? "w-auto" : "w-[300px]")}>
        {picked ? (
          renderCard(picked)
        ) : (
          <>
            <p className="flex items-baseline gap-2">
              <span className="text-body font-semibold text-primary">{shortDates.date(day.iso, { weekday: true })}</span>
              <span className="text-hint text-tertiary">{t("month.requestsOnDay", { count: requests.length })}</span>
            </p>
            <ul className="mt-2 flex flex-col">
              {requests.map((r) => {
                const policy = policyMap.get(r.policyId);
                const leave = leaveClasses(policy?.color);
                const waiting = r.status !== TimeOffRequestStatus.Approved;
                return (
                  <li key={r.id}>
                    <button type="button" onClick={() => setPicked(r)}
                            className="flex w-full items-center gap-2 rounded-control py-1.5 text-left hover:bg-subtle">
                      <PolicyMarker color={policy?.color} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body font-medium text-primary">
                          {policy?.name ?? tCalendar("balances.fallbackName")}
                        </span>
                        <span className="block truncate text-hint text-tertiary">{spanText(spanOf(r))}</span>
                      </span>
                      <span className="flex shrink-0 gap-0.5" aria-hidden>
                        {week.map((c, i) => (
                          <span
                            key={c.iso}
                            className={cn(
                              "size-2.5 rounded-glyph",
                              inRange(c.iso, { start: r.startDate, end: r.endDate })
                                ? waiting ? cn("border border-dashed bg-card", leave.border) : leave.edge
                                : "bg-mist",
                              i === col && "ring-1 ring-primary ring-offset-1",
                            )}
                          />
                        ))}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
};
