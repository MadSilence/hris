"use client";

import { FC, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { ArrowExpand01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ForbiddenError } from "@/components/clients/exceptions";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields";
import { useUser } from "@/components/hooks/useUser/useUser";
import {
  COMPANY_CALENDAR_ABSENCES_QUERY_KEY,
  useCompanyCalendarAbsences,
  useCompanyCalendarGroups,
  useCompanyCalendarViewCounts,
  useCompanyCalendarMarks,
  useCompanyCalendarOffCount,
  useCompanyCalendarPeople,
} from "@/components/modules/calendar/hooks/useCompanyCalendar";
import {
  useCalendarViewMutations,
  useCalendarViews,
} from "@/components/modules/calendar/hooks/useCalendarViews";
import { CompanyCalendarBoard } from "@/components/modules/calendar/components/CompanyCalendarBoard/CompanyCalendarBoard";
import type { LeaveDecisions } from "@/components/modules/calendar/components/CompanyCalendarBoard/boardContext";
import { displayName } from "@/components/modules/calendar/components/CompanyCalendarBoard/boardContext";
import { CompanyCalendarGroupedRows } from "@/components/modules/calendar/components/CompanyCalendarGroupedRows/CompanyCalendarGroupedRows";
import {
  CompanyCalendarToolbar,
  useMyTeamField,
  usePersonField,
} from "@/components/modules/calendar/components/CompanyCalendarToolbar/CompanyCalendarToolbar";
import {
  ShareFilterChip,
  ShareFilterChips,
  ShareViewButton,
  ShareViewPill,
  ViewsRow,
  shareChipClass,
  type ViewPill,
} from "@/components/ui/SavedViews";
import { CompanyRequestsDialog } from "@/components/modules/calendar/components/CompanyRequestsDialog";
import { OffTodayToggle } from "@/components/modules/calendar/components/OffTodayToggle/OffTodayToggle";
import { CompanyCalendarExport } from "@/components/modules/calendar/components/CompanyCalendarToolbar/CompanyCalendarExport";
import {
  BoardRequestTimeOff,
  type BoardRequest,
} from "@/components/modules/calendar/components/CompanyCalendarBoardContainer/BoardRequestTimeOff";
import { DeclineLeaveDialog, type DeclineTarget } from "@/components/modules/timeOff";
import { REQUEST_PARAM } from "@/components/modules/timeOff/lib/requestLink";
import { useLeaveRequestHref } from "@/components/modules/timeOff/lib/useLeaveRequestHref";
import { useApproveLeave } from "@/components/modules/timeOff/lib/useApproveLeave";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useAccess, useCanAccess, useCanAny } from "@/components/auth/useAccess";
import { ACCESS_SCOPES, hasReports, type AccessCheck } from "@/models/access";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { showError } from "@/lib/errors/errorToast";
import { isoToDate, useShortDates, useWeekStartsOn, localToday } from "@/lib/date";
import type { CalendarView } from "@/models/calendarView";
import type {
  CompanyCalendarAbsence,
  CompanyCalendarGrouping,
  CompanyCalendarUser,
} from "@/models/calendar";
import type { FilterDTO } from "@/models/user/fields";
import {
  availableGroupings,
  parseCalendarGrouping,
} from "@/components/modules/calendar/lib/grouping";
import { hidesRows } from "@/components/modules/calendar/lib/hidesRows";
import { addDays, nonWorkingDayTest, toISO } from "@/components/modules/calendar/lib/dateRange";
import {
  extendRange,
  initialRange,
  landingDay,
  rangeEnd,
  rangeISO,
  type BoardScale,
} from "@/components/modules/calendar/lib/boardGeometry";
import {
  BELOW_LIMIT_PARAM,
  BUILT_IN_VIEWS,
  calendarUrlQuery,
  parseCalendarUrl,
  WAITING_ON_PARAM,
} from "@/components/modules/calendar/lib/calendarUrlState";
import {
  MY_TEAM_FILTER,
  isMyTeamFilter,
  splitMyTeam,
} from "@/components/modules/calendar/lib/myTeam";
import PageTitle from "@/components/layout/PageTitle";

/** Any grant on leave that reaches past oneself. */
const OTHERS_LEAVE: AccessCheck[] = ACCESS_SCOPES.filter((scope) => scope !== "SELF").map(
  (scope) => ({ resource: "PEOPLE.TIME_OFF", action: "VIEW", scope }),
);

const NO_COLLAPSED: ReadonlySet<string> = new Set();
/** The export's window is a quarter at most. */
const EXPORT_MAX_DAYS = 93;

/** "My team" is offered to whoever has one: a manager, or somebody in a team. */
const myTeamFilter = (managesPeople: boolean, teamIds: string[]): FilterDTO[] | null =>
  managesPeople || teamIds.length > 0 ? [MY_TEAM_FILTER] : null;

/**
 * The company calendar: the header with Share and Export, the views
 * row, the toolbar and the board — and the state between them, which is also the page's address: a link opens
 * the same view, filters, grouping, scale and days, within the receiver's own access.
 */
export const CompanyCalendarBoardContainer: FC = () => {
  const t = useTranslations("calendar");
  const tCommon = useTranslations("common");
  const shortDates = useShortDates();
  const searchParams = useSearchParams();
  // The address is read once, on load; from then on the board writes it.
  const [initial] = useState(() => parseCalendarUrl(searchParams ?? new URLSearchParams()));
  const weekStartsOn = useWeekStartsOn();
  const todayISO = toISO(localToday());
  const queryClient = useQueryClient();

  const [scale, setScale] = useState<BoardScale>(initial.scale);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<FilterDTO[]>(initial.filters);
  const [grouping, setGrouping] = useState<CompanyCalendarGrouping | null>(initial.grouping);
  const [person, setPerson] = useState<string | null>(initial.person);
  const [activeView, setActiveView] = useState<string | null>(
    initial.view ?? (initial.filters.length > 0 || initial.person ? null : BUILT_IN_VIEWS.everyone),
  );
  // Which groups are folded. Not saved with a view and reset whenever the grouping changes.
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(NO_COLLAPSED);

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
  const { from, to } = rangeISO(range);

  const extend = useCallback((direction: "forward" | "back", days: number) => {
    setRange((r) => extendRange(r, direction, days));
  }, []);
  const goToday = () => {
    const landing = landingDay(localToday(), weekStartsOn, scale);
    if (landing < range.start || landing > rangeEnd(range))
      setRange(initialRange(localToday(), weekStartsOn));
    setTarget((t0) => ({ iso: toISO(landing), nonce: t0.nonce + 1 }));
  };
  const changeScale = (next: BoardScale) => {
    setScale(next);
    // The first day on screen stays first: a week from where the month was.
    setTarget((t0) => ({ iso: visible.first, nonce: t0.nonce + 1 }));
  };
  const onVisibleChange = useCallback((first: string, last: string) => {
    setVisible((v) => (v.first === first && v.last === last ? v : { first, last }));
  }, []);

  const debounced = useDebouncedValue(query.trim(), 300);
  const q = debounced.length >= 2 ? debounced : "";

  // Shading follows the company's configured week, not a hardcoded Saturday/Sunday.
  const { company } = useCompanyData();
  const isNonWorkingDay = useMemo(
    () => nonWorkingDayTest(company?.workingDays),
    [company?.workingDays],
  );

  const { data: fields } = useUserFields();
  const groupingOptions = useMemo(() => availableGroupings(fields), [fields]);
  const { data: views } = useCalendarViews();
  const viewMutations = useCalendarViewMutations();
  const { userId: me, user: meUser } = useCurrentUser();
  const { access } = useAccess();
  const managesPeople = hasReports(access);
  const myTeamIds = useMemo(() => (meUser?.teams ?? []).map((team) => team.id), [meUser?.teams]);
  const myTeam = useMemo(() => myTeamFilter(managesPeople, myTeamIds), [managesPeople, myTeamIds]);

  // ── One person: the board shows that person alone, read from their own record ──
  const onePerson = person !== null;
  const { data: personRecord, error: personError } = useUser(person ?? "");
  const personUsers = useMemo<CompanyCalendarUser[]>(
    () =>
      person && personRecord
        ? [
            {
              id: person,
              firstName: personRecord.firstName,
              lastName: personRecord.lastName,
              preferredName: personRecord.preferredName,
              email: personRecord.email ?? "",
              avatarUrl: personRecord.avatarUrl,
            },
          ]
        : [],
    [person, personRecord],
  );
  const effectiveGrouping = onePerson ? null : grouping;

  // ── "People off today": the reader's own today, counted within the current view and search ──
  const [offToday, setOffToday] = useState(false);
  const offOn = offToday && !onePerson ? todayISO : null;
  const { data: offCount } = useCompanyCalendarOffCount({ q, filters, day: todayISO });

  // Two queries, deliberately: the roster is keyed on the search and the filters alone, so loading more days keeps
  // every page already scrolled; the marks and the leave are keyed on the days and the rows.
  const {
    data: peoplePages,
    isLoading: peopleLoading,
    isError: peopleFailed,
    error: peopleError,
    refetch: refetchPeople,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useCompanyCalendarPeople({
    q,
    filters,
    offOn,
    enabled: effectiveGrouping === null && !onePerson,
  });

  const {
    data: groups,
    isLoading: groupsLoading,
    isError: groupsFailed,
    error: groupsError,
    refetch: refetchGroups,
  } = useCompanyCalendarGroups({ q, filters, offOn, groupBy: effectiveGrouping });

  const users = useMemo(
    () => (onePerson ? personUsers : (peoplePages?.pages ?? []).flatMap((p) => p.users)),
    [onePerson, personUsers, peoplePages],
  );
  const userIds = useMemo(() => users.map((u) => u.id), [users]);
  const flatIds = effectiveGrouping === null ? userIds : [];

  const {
    data: marks,
    isError: marksFailed,
    error: marksError,
    refetch: refetchMarks,
  } = useCompanyCalendarMarks({
    from,
    to,
    userIds: flatIds,
  });
  const {
    data: absences,
    isError: absencesFailed,
    error: absencesError,
    refetch: refetchAbsences,
  } = useCompanyCalendarAbsences({ from, to, userIds: flatIds });

  // ── Requesting from the board: one's own row; any row for a reader who may file leave for others ──
  const seesOthersLeave = useCanAny(OTHERS_LEAVE);
  const [listing, setListing] = useState(false);
  const waitingOn = searchParams?.get(WAITING_ON_PARAM) || null;
  const mayFileForOthers = useCanAccess("PEOPLE.TIME_OFF_POLICIES", "EDIT");
  const [boardRequest, setBoardRequest] = useState<BoardRequest | null>(null);
  const requestFor = useCallback(
    (u: CompanyCalendarUser) =>
      u.id === me || mayFileForOthers
        ? (start: string, end: string) =>
            setBoardRequest({ userId: u.id, name: displayName(u), start, end })
        : undefined,
    [me, mayFileForOthers],
  );

  // ── Deciding from the card ──
  const [declining, setDeclining] = useState<DeclineTarget | null>(null);
  const router = useRouter();
  const leaveHref = useLeaveRequestHref();
  const closeListing = () => {
    setListing(false);
    if (!waitingOn) return;
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    params.delete(WAITING_ON_PARAM);
    params.delete(BELOW_LIMIT_PARAM);
    const rest = params.toString();
    router.replace(rest ? `/calendar?${rest}` : "/calendar", { scroll: false });
  };
  // Approve is held on the server with Undo; while held, the board reads the
  // card as answered for its reader (`awaitingYou` false), so re-reading it is all the page does.
  const approveLeave = useApproveLeave();
  const refreshLeave = useCallback(
    () => void queryClient.invalidateQueries({ queryKey: [COMPANY_CALENDAR_ABSENCES_QUERY_KEY] }),
    [queryClient],
  );
  const decisions = useMemo<LeaveDecisions>(
    () => ({
      canDecide: (a: CompanyCalendarAbsence) =>
        Boolean(a.awaitingYou && a.status === "PENDING" && a.requestId),
      approve: (approval) => void approveLeave(approval),
      decline: (a: CompanyCalendarAbsence, name?: string) =>
        a.requestId &&
        setDeclining({
          requestId: a.requestId,
          startDate: a.requestStartDate ?? a.startDate,
          endDate: a.requestEndDate ?? a.endDate,
          startPart: a.startPart ?? null,
          endPart: a.endPart ?? null,
          fromHour: a.fromHour,
          toHour: a.toHour,
          policyName: a.policyName ?? a.leaveTypeName ?? null,
          policyColor: a.policyColor ?? null,
          firstName: name ?? null,
        }),
      openFull: (a: CompanyCalendarAbsence) =>
        a.requestId ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="-mr-1.5 size-7 text-tertiary"
            aria-label={t("card.openFull")}
            // The request in full over the board: `?leaveRequest=` on this page, which the app shell opens.
            onClick={() => router.push(leaveHref(a.requestId!), { scroll: false })}
          >
            <Icon icon={ArrowExpand01Icon} size="sm" />
          </Button>
        ) : null,
    }),
    [approveLeave, t, router, leaveHref],
  );

  // ── Views: "Everyone" and "My team" are built in; the reader's own are stored, in their order ──
  const builtIns = useMemo<ViewPill<CalendarView>[]>(
    () => [
      { id: BUILT_IN_VIEWS.everyone, name: tCommon("savedViews.everyone") },
      ...(myTeam ? [{ id: BUILT_IN_VIEWS.myTeam, name: t("views.myTeam") }] : []),
    ],
    [t, tCommon, myTeam],
  );
  const savedViews = useMemo(() => views ?? [], [views]);
  // The count beside each view: the people its filters show, within the reader's own scope.
  const viewFilters = useMemo(
    () => [
      { id: BUILT_IN_VIEWS.everyone, filters: [] as FilterDTO[] },
      ...(myTeam ? [{ id: BUILT_IN_VIEWS.myTeam, filters: myTeam }] : []),
      ...savedViews.map((v) => ({ id: v.id, filters: v.payload?.filters ?? [] })),
    ],
    [myTeam, savedViews],
  );
  const viewCounts = useCompanyCalendarViewCounts(viewFilters);

  const changeGrouping = useCallback((next: CompanyCalendarGrouping | null) => {
    setGrouping(next);
    setCollapsed(NO_COLLAPSED);
  }, []);

  // A view reopens in the shape it was saved in; a view saved before grouping existed carries no key: flat.
  const applyView = useCallback(
    (id: string) => {
      setPerson(null);
      setActiveView(id);
      if (id === BUILT_IN_VIEWS.everyone) {
        setFilters([]);
        return;
      }
      if (id === BUILT_IN_VIEWS.myTeam) {
        setFilters(myTeam ?? []);
        return;
      }
      const view = savedViews.find((v) => v.id === id);
      if (!view) return;
      setFilters(view.payload?.filters ?? []);
      if (view.payload?.density && view.payload.density !== scale)
        changeScale(view.payload.density);
      changeGrouping(parseCalendarGrouping(view.payload?.grouping));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [savedViews, myTeam, scale, changeGrouping],
  );

  // A link that names a view: "My team" once the reader's people are known; one of their own once the views are. Only
  // the filters are taken from it: the scale and the grouping are the address's, which may have moved on from the view.
  const appliedFromLink = useRef(false);
  useEffect(() => {
    if (appliedFromLink.current || !initial.view || initial.filters.length > 0) return;
    if (initial.view === BUILT_IN_VIEWS.myTeam && myTeam) {
      appliedFromLink.current = true;
      setFilters(myTeam);
      return;
    }
    const linked = views?.find((v) => v.id === initial.view);
    if (linked) {
      appliedFromLink.current = true;
      setFilters(linked.payload?.filters ?? []);
    }
  }, [initial, myTeam, views]);

  const saveView = (name: string) =>
    viewMutations.create.mutate(
      { name, payload: { filters, density: scale, grouping } },
      { onSuccess: (created) => setActiveView(created.id), onError: showError },
    );
  const renameView = (view: CalendarView, name: string) =>
    viewMutations.update.mutate(
      { id: view.id, name, payload: view.payload },
      { onError: showError },
    );
  const deleteView = async (view: CalendarView) => {
    if ((await viewMutations.remove.hold(view)) && view.id === activeView) applyView(BUILT_IN_VIEWS.everyone);
  };
  const reorderViews = (ids: string[]) => viewMutations.reorder.mutate(ids, { onError: showError });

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

  const toggleGroup = useCallback((key: string) => {
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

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

  // ── What the board says when it has no rows ──
  const peopleLost = hidesRows({ isError: peopleFailed, error: peopleError, data: peoplePages });
  const groupsLost = hidesRows({ isError: groupsFailed, error: groupsError, data: groups });
  const marksLost = hidesRows({ isError: marksFailed, error: marksError, data: marks });
  const absencesLost = hidesRows({ isError: absencesFailed, error: absencesError, data: absences });
  const personLost = hidesRows({ isError: Boolean(personError), error: personError, data: personRecord });
  const failed = onePerson
    ? personLost || marksLost || absencesLost
    : effectiveGrouping === null
      ? peopleLost || marksLost || absencesLost
      : groupsLost;
  const failure = onePerson
    ? personLost
      ? personError
      : marksLost
        ? marksError
        : absencesError
    : effectiveGrouping === null
      ? peopleLost
        ? peopleError
        : marksLost
          ? marksError
          : absencesError
      : groupsError;
  const retry = () =>
    void (effectiveGrouping !== null
      ? refetchGroups()
      : peopleLost
        ? refetchPeople()
        : marksLost
          ? refetchMarks()
          : refetchAbsences());
  const loading = onePerson
    ? !personRecord && !personError
    : effectiveGrouping === null
      ? peopleLoading
      : groupsLoading;
  const empty =
    !loading && (effectiveGrouping === null ? users.length === 0 : (groups?.length ?? 0) === 0);

  const overlay = failed ? (
    failure instanceof ForbiddenError ? (
      <EmptyState
        fill
        scene="policies"
        title={t("states.noAccessTitle")}
        description={t("states.noAccessHint")}
      />
    ) : (
      <EmptyState
        fill
        scene="something-broke"
        title={t("states.errorTitle")}
        description={t("states.errorHint")}
        action={
          <Button type="button" variant="secondary" onClick={retry}>
            {t("states.tryAgain")}
          </Button>
        }
      />
    )
  ) : empty ? (
    q ? (
      <EmptyState
        fill
        scene="no-results"
        title={t("states.noResultsTitle")}
        description={t("states.noResultsHint")}
      />
    ) : filters.length > 0 ? (
      <EmptyState
        fill
        scene="no-match"
        title={t("states.noMatchTitle")}
        description={t("states.noMatchHint")}
        action={
          <Button type="button" variant="secondary" onClick={() => changeFilters([])}>
            {t("states.clearAll")}
          </Button>
        }
      />
    ) : (
      <EmptyState fill scene="no-results" title={t("states.noResultsTitle")} description="" />
    )
  ) : undefined;

  const personField = usePersonField();
  const myTeamField = useMyTeamField();
  const activeName =
    activeView === null
      ? null
      : ([...builtIns, ...savedViews].find((v) => v.id === activeView)?.name ?? null);
  const exportTo = (() => {
    const last = addDays(isoToDate(visible.first), EXPORT_MAX_DAYS - 1);
    return visible.last < toISO(last) ? visible.last : toISO(last);
  })();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <section className="flex flex-none items-start gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <PageTitle>{t("page.title")}</PageTitle>
          <p className="text-body text-secondary">{t("page.description")}</p>
        </div>
        <span className="flex-1" />
        <ShareViewButton
          href={() => `${window.location.pathname}${calendarUrlQuery(urlState)}`}
          name={activeName}
          description={t("share.keeps")}
        >
          {activeName ? <ShareViewPill name={activeName} /> : null}
          {splitMyTeam(filters).myTeam ? (
            <ShareFilterChip filter={MY_TEAM_FILTER} field={myTeamField} dto={null} />
          ) : null}
          <ShareFilterChips fields={fields} filters={splitMyTeam(filters).rest} />
          {person ? (
            <ShareFilterChip
              filter={{ field: "person", op: "eq", value: person }}
              field={personField}
              dto={null}
            />
          ) : null}
          <span className={shareChipClass}>
            {t.rich("share.period", {
              scale,
              date: shortDates.date(visible.first, { hideYear: true }),
              b: (text) => <b className="font-medium text-primary">{text}</b>,
            })}
          </span>
        </ShareViewButton>
        <CompanyCalendarExport from={visible.first} to={exportTo} q={q} filters={filters} offOn={offOn} />
      </section>

      <div className="flex flex-none items-center gap-4 pt-4">
        <div className="min-w-0 flex-1">
          <ViewsRow
            builtIns={builtIns}
            views={savedViews}
            activeId={activeView}
            counts={viewCounts}
            onPick={applyView}
            onSave={saveView}
            onRename={renameView}
            onDelete={(view) => void deleteView(view)}
            onReorder={reorderViews}
            busy={
              viewMutations.create.isPending ||
              viewMutations.remove.isPending ||
              viewMutations.update.isPending
            }
          />
        </div>
        {onePerson ? null : (
          <OffTodayToggle count={offCount} on={offToday} onChange={setOffToday} />
        )}
      </div>

      <div className="flex-none pt-5">
        <CompanyCalendarToolbar
          query={query}
          onQueryChange={setQuery}
          fields={fields}
          filters={filters}
          onFiltersChange={changeFilters}
          person={person}
          onClearPerson={clearPerson}
          grouping={effectiveGrouping}
          groupingOptions={onePerson ? [] : groupingOptions}
          onGroupingChange={changeGrouping}
          scale={scale}
          onScaleChange={changeScale}
          onToday={goToday}
          {...(seesOthersLeave ? { onRequests: () => setListing(true) } : {})}
        />
      </div>

      {/* Full-bleed: past the page's padding left, right and below. */}
      <div className="-mx-(--page-padding-narrow) -mb-(--page-padding-y) mt-1.5 flex min-h-0 flex-1 flex-col xl:-mx-(--page-padding)">
        <CompanyCalendarBoard
          range={range}
          scale={scale}
          todayISO={todayISO}
          isNonWorkingDay={isNonWorkingDay}
          onExtend={extend}
          scrollTarget={target}
          onVisibleChange={onVisibleChange}
          users={users}
          marks={marks ?? []}
          absences={absences ?? []}
          isLoading={loading}
          hasMore={!onePerson && hasNextPage}
          isLoadingMore={isFetchingNextPage}
          onLoadMore={() => void fetchNextPage()}
          requestFor={requestFor}
          decisions={decisions}
          overlay={overlay}
          foot={
            !onePerson && isFetchNextPageError ? (
              <ErrorState compact error={peopleError} onRetry={() => void fetchNextPage()} />
            ) : undefined
          }
          scrollResetKey={effectiveGrouping ?? "flat"}
          {...(effectiveGrouping !== null
            ? {
                grouped: (
                  <CompanyCalendarGroupedRows
                    grouping={effectiveGrouping}
                    groups={groups}
                    isLoading={groupsLoading}
                    collapsed={collapsed}
                    onToggle={toggleGroup}
                    requestFor={requestFor}
                    q={q}
                    filters={filters}
                    offOn={offOn}
                    from={from}
                    to={to}
                  />
                ),
              }
            : {})}
        />
      </div>

      {boardRequest ? (
        <BoardRequestTimeOff request={boardRequest} onClose={() => setBoardRequest(null)} />
      ) : null}
      {listing || (waitingOn && seesOthersLeave) ? (
        <CompanyRequestsDialog
          key={waitingOn ?? "all"}
          waitingOn={waitingOn}
          belowLimit={Boolean(waitingOn && searchParams?.get(BELOW_LIMIT_PARAM))}
          open={!searchParams?.get(REQUEST_PARAM)}
          onOpenRequest={(id) => router.push(leaveHref(id), { scroll: false })}
          onClose={closeListing}
        />
      ) : null}
      <DeclineLeaveDialog
        target={declining}
        onClose={() => setDeclining(null)}
        onDeclined={refreshLeave}
      />
    </div>
  );
};

export default CompanyCalendarBoardContainer;
