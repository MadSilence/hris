"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { REQUEST_PARAM } from "@/components/modules/timeOff/lib/requestLink";
import { isoToDate, localToday, useWeekStartsOn } from "@/lib/date";
import type { CompanyCalendarGrouping } from "@/models/calendar";
import type { FilterDTO } from "@/models/user/fields";
import {
  extendRange,
  initialRange,
  landingDay,
  rangeEnd,
  type BoardScale,
} from "@/components/modules/calendar/lib/boardGeometry";
import {
  BELOW_LIMIT_PARAM,
  BUILT_IN_VIEWS,
  calendarUrlQuery,
  parseCalendarUrl,
  WAITING_ON_PARAM,
} from "@/components/modules/calendar/lib/calendarUrlState";
import { toISO } from "@/components/modules/calendar/lib/dateRange";
import { isMyTeamFilter } from "@/components/modules/calendar/lib/myTeam";

/** The board's state that is also the page's address: the view, filters, grouping, scale, days and one person. */
export const useBoardAddress = () => {
  const searchParams = useSearchParams();
  // The address is read once, on load; from then on the board writes it.
  const [initial] = useState(() => parseCalendarUrl(searchParams ?? new URLSearchParams()));
  const weekStartsOn = useWeekStartsOn();

  const [scale, setScale] = useState<BoardScale>(initial.scale);
  const [filters, setFilters] = useState<FilterDTO[]>(initial.filters);
  const [grouping, setGrouping] = useState<CompanyCalendarGrouping | null>(initial.grouping);
  const [person, setPerson] = useState<string | null>(initial.person);
  const [activeView, setActiveView] = useState<string | null>(
    initial.view ?? (initial.filters.length > 0 || initial.person ? null : BUILT_IN_VIEWS.everyone),
  );
  // One person is never grouped; the grouping chosen before comes back with everybody.
  const effectiveGrouping = person !== null ? null : grouping;

  // ── The days: a run that grows at either end as the reader scrolls ──
  const [range, setRange] = useState(() =>
    initialRange(initial.from ? isoToDate(initial.from) : localToday(), weekStartsOn),
  );
  // `?from=` is the first day on screen, exactly as a link carried it; without it the board lands on today.
  const [target, setTarget] = useState(() => ({
    iso: initial.from ?? toISO(landingDay(localToday(), weekStartsOn, initial.scale)),
    nonce: 0,
  }));
  const [visible, setVisible] = useState({ first: target.iso, last: target.iso });

  const extend = useCallback((direction: "forward" | "back", days: number) => {
    setRange((r) => extendRange(r, direction, days));
  }, []);
  const goToday = () => {
    const landing = landingDay(localToday(), weekStartsOn, scale);
    if (landing < range.start || landing > rangeEnd(range))
      setRange(initialRange(localToday(), weekStartsOn));
    setTarget((t0) => ({ iso: toISO(landing), nonce: t0.nonce + 1 }));
  };
  const firstVisible = visible.first;
  const changeScale = useCallback(
    (next: BoardScale) => {
      setScale(next);
      // The first day on screen stays first: a week from where the month was.
      setTarget((t0) => ({ iso: firstVisible, nonce: t0.nonce + 1 }));
    },
    [firstVisible],
  );
  const onVisibleChange = useCallback((first: string, last: string) => {
    setVisible((v) => (v.first === first && v.last === last ? v : { first, last }));
  }, []);

  // Editing the filters by hand detaches from the view whose filters they were.
  const changeFilters = useCallback((next: FilterDTO[]) => {
    setFilters(next);
    setActiveView(
      next.length === 0
        ? BUILT_IN_VIEWS.everyone
        : next.length === 1 && isMyTeamFilter(next[0])
          ? BUILT_IN_VIEWS.myTeam
          : null,
    );
  }, []);
  const clearPerson = () => {
    setPerson(null);
    if (filters.length === 0) setActiveView(BUILT_IN_VIEWS.everyone);
  };

  // ── The address follows the board: a link to what is on screen ──
  const urlState = useMemo(
    () => ({
      view: activeView,
      filters,
      grouping: effectiveGrouping,
      scale,
      // The board where it lands on today leaves `from` out, so a plain `/calendar` — reloaded tomorrow, or shared —
      // opens on that day's today rather than on a day that has since gone by.
      from:
        visible.first === toISO(landingDay(localToday(), weekStartsOn, scale)) ? null : visible.first,
      person,
    }),
    [activeView, filters, effectiveGrouping, scale, visible.first, person, weekStartsOn],
  );
  useEffect(() => {
    const id = window.setTimeout(() => {
      // What is open over the board stays in the address while the board rewrites the rest.
      const current = new URLSearchParams(window.location.search);
      const params = new URLSearchParams(calendarUrlQuery(urlState));
      for (const key of [WAITING_ON_PARAM, BELOW_LIMIT_PARAM, REQUEST_PARAM]) {
        const open = current.get(key);
        if (open) params.set(key, open);
      }
      const query = params.toString();
      const next = `${window.location.pathname}${query ? `?${query}` : ""}`;
      if (next !== `${window.location.pathname}${window.location.search}`)
        window.history.replaceState(window.history.state, "", next);
    }, 300);
    return () => window.clearTimeout(id);
  }, [urlState]);

  return {
    initial,
    scale,
    changeScale,
    filters,
    setFilters,
    changeFilters,
    grouping,
    effectiveGrouping,
    setGrouping,
    person,
    setPerson,
    clearPerson,
    activeView,
    setActiveView,
    range,
    extend,
    target,
    goToday,
    visible,
    onVisibleChange,
    shareHref: () => `${window.location.pathname}${calendarUrlQuery(urlState)}`,
  };
};

export type BoardAddress = ReturnType<typeof useBoardAddress>;
