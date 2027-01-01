"use client";

import { AccessDenied } from "@/components/auth/AccessDenied";
import { FC, useCallback, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowExpand01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ForbiddenError } from "@/components/clients/exceptions";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { useUserFields } from "@/components/hooks/useUserFields";
import { useUser } from "@/components/hooks/useUser/useUser";
import {
  useCompanyCalendarAbsences,
  useCompanyCalendarGroups,
  useCompanyCalendarMarks,
  useCompanyCalendarOffCount,
  useCompanyCalendarPeople,
} from "@/components/modules/calendar/hooks/useCompanyCalendar";
import { useBoardAddress } from "@/components/modules/calendar/hooks/useBoardAddress";
import { useBoardViews } from "@/components/modules/calendar/hooks/useBoardViews";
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
} from "@/components/ui/SavedViews";
import { CompanyRequestsDialog } from "@/components/modules/calendar/components/CompanyRequestsDialog";
import { OffTodayToggle } from "@/components/modules/calendar/components/OffTodayToggle/OffTodayToggle";
import { CompanyCalendarExport } from "@/components/modules/calendar/components/CompanyCalendarToolbar/CompanyCalendarExport";
import {
  BoardRequestTimeOff,
  type BoardRequest,
} from "@/components/modules/calendar/components/CompanyCalendarBoardContainer/BoardRequestTimeOff";
import { useLeaveRequestContext } from "@/components/modules/timeOff/lib/requestQuery";
import { DeclineLeaveDialog, type DeclineTarget } from "@/components/modules/timeOff";
import { REQUEST_PARAM } from "@/components/modules/timeOff/lib/requestLink";
import { useLeaveRequestHref } from "@/components/modules/timeOff/lib/useLeaveRequestHref";
import { useApproveLeave } from "@/components/modules/timeOff/lib/useApproveLeave";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useCanAccess, useCanAny } from "@/components/auth/useAccess";
import { ACCESS_SCOPES, type AccessCheck } from "@/models/access";
import { useIsNonWorking } from "@/components/providers/CompanyDataProvider/useIsNonWorking";
import { dateToISO, isoToDate, useShortDates, localToday, shiftDate } from "@/lib/date";
import type {
  CompanyCalendarAbsence,
  CompanyCalendarGrouping,
  CompanyCalendarUser,
} from "@/models/calendar";
import type { FilterDTO } from "@/models/user/fields";
import { availableGroupings } from "@/components/modules/calendar/lib/grouping";
import { rowsState, type Read } from "@/components/modules/calendar/lib/rowsState";
import { rangeISO } from "@/components/modules/calendar/lib/boardGeometry";
import {
  BUILT_IN_VIEWS,
  BELOW_LIMIT_PARAM,
  WAITING_ON_PARAM,
} from "@/components/modules/calendar/lib/calendarUrlState";
import { MY_TEAM_FILTER, splitMyTeam } from "@/components/modules/calendar/lib/myTeam";
import PageTitle from "@/components/layout/PageTitle";
import { useHint, useStood } from "@/components/modules/hints";

/** Any grant on leave that reaches past oneself. */
const OTHERS_LEAVE: AccessCheck[] = ACCESS_SCOPES.filter((scope) => scope !== "SELF").map(
  (scope) => ({ resource: "PEOPLE.TIME_OFF", action: "VIEW", scope }),
);

const NO_COLLAPSED: ReadonlySet<string> = new Set();
const NO_FILTERS: FilterDTO[] = [];
/** The export's window is a quarter at most. */
const EXPORT_MAX_DAYS = 93;

/**
 * The company calendar: the header with Share and Export, the views
 * row, the toolbar and the board — and the state between them, which is also the page's address: a link opens
 * the same view, filters, grouping, scale and days, within the receiver's own access.
 */
export const CompanyCalendarBoardContainer: FC = () => {
  const t = useTranslations("calendar");
  const shortDates = useShortDates();
  const searchParams = useSearchParams();
  const todayISO = dateToISO(localToday());

  const address = useBoardAddress();
  const {
    scale,
    changeScale,
    filters,
    changeFilters,
    effectiveGrouping,
    setGrouping,
    person,
    clearPerson,
    activeView,
    range,
    extend,
    target,
    goToday,
    visible,
    onVisibleChange,
  } = address;
  const { from, to } = rangeISO(range);
  const [query, setQuery] = useState("");
  // Which groups are folded. Not saved with a view and reset whenever the grouping changes.
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(NO_COLLAPSED);

  const changeGrouping = useCallback(
    (next: CompanyCalendarGrouping | null) => {
      setGrouping(next);
      setCollapsed(NO_COLLAPSED);
    },
    [setGrouping],
  );
  const views = useBoardViews(address, changeGrouping);

  const debounced = useDebouncedValue(query.trim(), 300);
  const q = debounced.length >= 2 ? debounced : "";

  // Shading follows the company's configured week, not a hardcoded Saturday/Sunday.
  const isNonWorkingDay = useIsNonWorking();

  const { data: fields } = useUserFields();
  const groupingOptions = useMemo(() => availableGroupings(fields), [fields]);
  const { userId: me } = useCurrentUser();

  // ── One person: the board shows that person alone, read from their own record ──
  const onePerson = person !== null;
  const personRead = useUser(person ?? "");
  const { data: personRecord, error: personError } = personRead;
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

  // ── "People off today": the reader's own today, counted within the current view and search ──
  const [offToday, setOffToday] = useState(false);
  const offOn = offToday && !onePerson ? todayISO : null;
  const { data: offCount } = useCompanyCalendarOffCount({ q, filters, day: todayISO });

  // Two queries, deliberately: the roster is keyed on the search and the filters alone, so loading more days keeps
  // every page already scrolled; the marks and the leave are keyed on the days and the rows.
  const peopleRead = useCompanyCalendarPeople({
    q,
    filters,
    offOn,
    enabled: effectiveGrouping === null && !onePerson,
  });
  const { data: peoplePages, fetchNextPage } = peopleRead;
  const groupsRead = useCompanyCalendarGroups({ q, filters, offOn, groupBy: effectiveGrouping });
  const groups = groupsRead.data;

  const users = useMemo(
    () => (onePerson ? personUsers : (peoplePages?.pages ?? []).flatMap((p) => p.users)),
    [onePerson, personUsers, peoplePages],
  );
  const userIds = useMemo(() => users.map((u) => u.id), [users]);
  const flatIds = effectiveGrouping === null ? userIds : [];

  const marksRead = useCompanyCalendarMarks({ from, to, userIds: flatIds });
  const absencesRead = useCompanyCalendarAbsences({ from, to, userIds: flatIds });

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
  // Changed since the board was read: the window takes the new dates and version, and the next press works.
  const declinedNow = useLeaveRequestContext(declining?.requestId ?? null, { staleTime: 30_000 }).data?.request;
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
  const decisions = useMemo<LeaveDecisions>(
    () => ({
      canDecide: (a: CompanyCalendarAbsence) =>
        Boolean(a.awaitingYou && a.status === "PENDING" && a.requestId),
      approve: (approval) => void approveLeave(approval),
      decline: (a: CompanyCalendarAbsence, version: number | null, name?: string) =>
        a.requestId &&
        setDeclining({
          requestId: a.requestId,
          version,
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
            className="-mr-1.5 text-tertiary"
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

  const toggleGroup = useCallback((key: string) => {
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  // ── What the board says when it has no rows ──
  const again = (read: Read & { refetch: () => unknown }) => ({
    isError: read.isError,
    error: read.error,
    data: read.data,
    again: () => void read.refetch(),
  });
  const reads = onePerson
    ? [
        {
          isError: Boolean(personError),
          error: personError as unknown,
          data: personRecord as unknown,
          again: () => void personRead.mutate(),
        },
        again(marksRead), again(absencesRead)]
    : effectiveGrouping === null
      ? [again(peopleRead), again(marksRead), again(absencesRead)]
      : [again(groupsRead)];
  const loading = onePerson
    ? !personRecord && !personError
    : effectiveGrouping === null
      ? peopleRead.isLoading
      : groupsRead.isLoading;
  const { lost, waiting } = rowsState(reads, loading);
  const empty =
    !waiting && (effectiveGrouping === null ? users.length === 0 : (groups?.length ?? 0) === 0);

  const overlay = lost ? (
    <EmptyState
      fill
      scene="something-broke"
      title={t("states.errorTitle")}
      description={t("states.errorHint")}
      action={
        <Button type="button" onClick={lost.again}>
          {t("states.tryAgain")}
        </Button>
      }
    />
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

  const shareHint = useHint(
    "share-calendar",
    useStood(filters.length > 0 || (activeView !== null && activeView !== BUILT_IN_VIEWS.everyone) || visible.first > todayISO || visible.last < todayISO),
  );
  const personField = usePersonField();
  const myTeamField = useMyTeamField();
  const exportTo = (() => {
    const last = shiftDate(isoToDate(visible.first), EXPORT_MAX_DAYS - 1);
    return visible.last < dateToISO(last) ? visible.last : dateToISO(last);
  })();

  if (lost?.error instanceof ForbiddenError) return <AccessDenied />;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <section className="flex flex-none items-start gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <PageTitle>{t("page.title")}</PageTitle>
          <p className="text-body text-secondary">{t("page.description")}</p>
        </div>
        <span className="flex-1" />
        <ShareViewButton
          href={address.shareHref}
          name={views.activeName}
          hint={shareHint}
          description={t("share.keeps")}
        >
          {views.activeName ? <ShareViewPill name={views.activeName} /> : null}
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
        {/* One person's board has no search and no filters on it, so its file has none either. */}
        <CompanyCalendarExport
          from={visible.first}
          to={exportTo}
          q={onePerson ? undefined : q}
          filters={onePerson ? NO_FILTERS : filters}
          offOn={offOn}
          person={person}
        />
      </section>

      <div className="flex flex-none items-center gap-4 pt-4">
        <div className="min-w-0 flex-1">
          <ViewsRow
            builtIns={views.builtIns}
            views={views.savedViews}
            activeId={activeView}
            counts={views.counts}
            onPick={views.applyView}
            onSave={views.saveView}
            onRename={views.renameView}
            onDelete={(view) => void views.deleteView(view)}
            onReorder={views.reorderViews}
            busy={views.busy}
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
          marks={marksRead.data ?? []}
          absences={absencesRead.data ?? []}
          isLoading={loading}
          hasMore={!onePerson && peopleRead.hasNextPage}
          isLoadingMore={peopleRead.isFetchingNextPage}
          onLoadMore={() => void fetchNextPage()}
          requestFor={requestFor}
          decisions={decisions}
          overlay={overlay}
          foot={
            !onePerson && peopleRead.isFetchNextPageError ? (
              <ErrorState compact error={peopleRead.error} onRetry={() => void fetchNextPage()} />
            ) : undefined
          }
          scrollResetKey={effectiveGrouping ?? "flat"}
          {...(effectiveGrouping !== null
            ? {
                grouped: (
                  <CompanyCalendarGroupedRows
                    grouping={effectiveGrouping}
                    groups={groups}
                    isLoading={groupsRead.isLoading}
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
        target={declining && declinedNow
          ? {
              ...declining,
              version: declinedNow.version,
              startDate: declinedNow.startDate,
              endDate: declinedNow.endDate,
              startPart: declinedNow.startPart,
              endPart: declinedNow.endPart,
              fromHour: declinedNow.fromHour,
              toHour: declinedNow.toHour,
            }
          : declining}
        onClose={() => setDeclining(null)}
      />
    </div>
  );
};

export default CompanyCalendarBoardContainer;
