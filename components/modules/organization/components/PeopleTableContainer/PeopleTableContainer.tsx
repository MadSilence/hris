"use client";

import Link from "next/link";
import { useIsDemo } from "@/components/modules/demo";
import { SelectionBar } from "@/components/ui/SelectionBar";
import { UserQuestion01Icon, Download04Icon, File01Icon, Idea01Icon, MoreHorizontalIcon, PencilEdit02Icon, Upload01Icon } from "@hugeicons/core-free-icons";
import { useCanAccess } from "@/components/auth/useAccess";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { RequestManyDialog } from "@/components/modules/documents/components/RequestManyDialog";
import { RequestDetailsWindow } from "@/components/modules/profileChanges";
import { EmptyState } from "@/components/feedback/EmptyState";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/desact/dropdown-menu";

import PeopleTable, { PeopleGrid, PeopleSelectableContext, PeopleSkeletonRow, type PeopleColumn } from "@/components/modules/organization/components/PeopleTable/PeopleTable";
import { PeopleSkillsFilterContext } from "@/components/modules/organization/components/PeopleTable/PeopleCell";
import { skillsFilterOf, withSkillsColumn } from "@/components/modules/organization/components/PeopleTable/skillsColumn";
import { useSkillsFieldId } from "@/components/modules/publicProfile/hooks";
import { SYSTEM_FIELD_KEYS } from "@/models/user/fieldLabels";
import {
  PeopleGroupedRows,
  usePeopleGroups,
} from "@/components/modules/organization/components/PeopleTable/PeopleGroupedRows";
import PeopleTopbar from "@/components/modules/organization/components/PeopleTopbar/PeopleTopbar";
import { PeopleExport } from "@/components/modules/organization/components/PeopleTopbar/components/PeopleExport";
import BulkEditModal, { type BulkEditTarget } from "@/components/modules/organization/components/BulkEdit/BulkEditModal";
import { AddPersonModal } from "@/components/modules/organization/components/AddPerson";
import { OrganizationFrame } from "@/components/modules/organization/components/OrganizationFrame";
import { OrganizationNoAccess } from "@/components/modules/organization/components/OrganizationFrame/OrganizationNoAccess";

import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { ErrorState } from "@/components/feedback/ErrorState";
import { isReadCompanyWide } from "@/models/user/fields";
import type { FieldDTO, FilterDTO, UsersSearchRequest } from "@/models/user/fields";
import type { ColumnItem } from "@/models/userTable";
import type { PeopleView, ViewPayload } from "@/models/peopleView";
import { usePeopleSearchInfinite } from "@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearchInfinite";
import { usePeopleSearchCount } from "@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearchCount";
import { peopleHeld } from "@/components/modules/organization/hooks/usePeopleSearch/peopleHeld";
import { bulkTargetFor, heldCountFor, offersAllMatching, shownSelection } from "./selection";
import { useLastHeight } from "./useLastHeight";
import { arrangeColumns, usePeopleColumnsPreference } from "./peopleColumnsPreference";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields";
import { useDraftCount } from "@/components/modules/organization/hooks/useDraftCount";
import {
  usePeopleViewCounts,
  usePeopleViewMutations,
  usePeopleViews,
} from "@/components/modules/organization/components/PeopleViews/hooks/usePeopleViews";
import { applyPayload, extractPayload } from "@/components/modules/organization/components/PeopleViews/utils/viewPayload";
import {
  decodeTableState,
  encodeTableState,
  hasTableState,
  urlStateToPayload,
  type TableStateDefaults,
} from "@/components/modules/organization/components/PeopleViews/utils/tableUrlState";
import { ShareFilterChips, ShareViewButton, ShareViewPill, ViewsRow, type ViewPill } from "@/components/ui/SavedViews";
import { availableGroupings, type PeopleGrouping } from "@/components/ui/Grouping";
import { ForbiddenError } from "@/components/clients/exceptions";
import { showError } from "@/lib/errors/errorToast";
import { explain } from "@/lib/feedback/explainToast";
import { useAskAboutSelection, useAssistant, useAssistantPageFacts } from "@/components/modules/assistant";

const PAGE_SIZE = 100;

type SortDir = "asc" | "desc";
type SortState = { fieldId: string; dir: SortDir } | null;

/** The default columns: Name · Job title · Department · Team · Manager · Status. The rest only through Columns. */
const DEFAULT_COLUMNS = ["sys:first_name", "sys:job", "sys:department", "sys:team", "sys:manager", "sys:status"];
const DEFAULT_SORT: SortState = { fieldId: "first_name", dir: "asc" };

/** "Everyone" — built in, always first, never stored. */
const EVERYONE = "everyone";
const EMPTY_VIEW: ViewPayload = { columns: [], filters: [], sort: null };
const NO_COLLAPSED: ReadonlySet<string> = new Set();

/**
 * The name column carries both names — the cell renders "First Last" as one — so the table offers a single **Name**
 * column and drops the separate Last name one. Only the *column* list is trimmed: filters, bulk edit and the profile
 * still address the two fields separately, which is what their labels in the field registry are for.
 */
const NAME_COLUMN_ID = "sys:first_name";
const LAST_NAME_FIELD_ID = "sys:last_name";

/**
 * Who has two-step sign-in is answered on Settings → Login & SSO, not as a column a list of colleagues can carry. The
 * field stays a filter and a profile value.
 */
const NOT_A_COLUMN = new Set([LAST_NAME_FIELD_ID, "sys:two_step"]);

const isColumnOffered = (f: FieldDTO): boolean => !NOT_A_COLUMN.has(f.id);

const columnLabel = (f: FieldDTO, nameLabel: string): string =>
  f.id === NAME_COLUMN_ID ? nameLabel : f.label ?? f.key ?? f.id;

/** The columns in the default order, each labelled; the rest after them, off. */
const defaultColumns = (visible: FieldDTO[], nameLabel: string): ColumnItem[] => {
  const byId = new Map(visible.map((f) => [f.id, f]));
  const on = DEFAULT_COLUMNS.filter((id) => byId.has(id)).map((id) => byId.get(id)!);
  const off = visible.filter((f) => !DEFAULT_COLUMNS.includes(f.id));
  const toColumn = (f: FieldDTO, checked: boolean): ColumnItem => ({
    id: f.id,
    label: columnLabel(f, nameLabel),
    checked: checked || f.id === NAME_COLUMN_ID,
    group: f.isSystem ? "system" : "other",
  });
  return [...on.map((f) => toColumn(f, true)), ...off.map((f) => toColumn(f, false))];
};

/**
 * Organization › People: the frame with Share · ⋯ · Add person, the
 * calendar's views row, the toolbar or — while people are picked — the selection bar, and the table, flat or grouped.
 * The state between them is also the page's address (`tableUrlState.ts`): a link opens the same view, filters,
 * search, sort, grouping, columns and segment, within the receiver's own access.
 */
const PeopleTableContainer: React.FC = () => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const tSigning = useTranslations("signing");
  const tChanges = useTranslations("profileChanges");
  const canRequestDocuments = useCanAccess("PEOPLE.DOCUMENTS", "EDIT");
  // Picking people, saving a view and choosing columns are for whoever works on the list; a reader gets the plain one.
  const worksOnPeople = useCanAccess("PEOPLE.PROFILE", "EDIT");
  const addsPeople = useCanAccess("PEOPLE.PROFILE", "MANAGE", "COMPANY");
  const tAccess = useTranslations("access");
  const nameLabel = tCommon("fields.personName");
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [addPersonOpen, setAddPersonOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [toolbarRef, toolbarHeight] = useLastHeight();
  // First name, not last: the table shows one Name column and it sorts by first name.
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT);
  const [filters, setFilters] = useState<FilterDTO[]>([]);
  const [query, setQuery] = useState("");
  const [grouping, setGrouping] = useState<PeopleGrouping | null>(null);
  // Which groups are folded. Not saved with a view and reset whenever the grouping changes.
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(NO_COLLAPSED);
  /**
   * A view, not a filter: the drafts are a separate segment of the directory, so the employee list
   * and its total never quietly grow by people nobody has started.
   */
  const [showDrafts, setShowDrafts] = useState(false);
  // A demo's directory can hide its sample people; a live company has none to hide.
  const isDemo = useIsDemo();
  const [hideSamples, setHideSamples] = useState(false);
  const { data: draftCount } = useDraftCount();

  const [urlReady, setUrlReady] = useState(false);
  // A link brought a search the list has not taken up yet.
  const [linkQuery, setLinkQuery] = useState(false);
  const debouncedQ = useDebouncedValue(query.trim(), 300);
  const qForApi = debouncedQ.length >= 2 ? debouncedQ : undefined;

  // ── Selection ──
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  // "Select all N": the operation then targets the table's whole set, not the ids held.
  const [allMatching, setAllMatching] = useState(false);

  const clearSelection = useCallback(() => {
    setAllMatching(false);
    setSelectedIds(new Set());
  }, []);

  const toggleOne = useCallback((id: string, checked: boolean) => {
    setAllMatching(false);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const toggleAll = useCallback((ids: string[], checked: boolean) => {
    if (!checked) setAllMatching(false);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (checked ? next.add(id) : next.delete(id)));
      return next;
    });
  }, []);

  useEffect(() => {
    clearSelection();
  }, [debouncedQ, filters, sort?.fieldId, sort?.dir, showDrafts, hideSamples, grouping, clearSelection]);

  // ── Columns ──
  const { data: fieldsData, isLoading: fieldsLoading, error: fieldsError, refetch: refetchFields } = useUserFields();
  const visibleFields = useMemo(() => (fieldsData ?? []).filter(isReadCompanyWide).filter(isColumnOffered), [fieldsData]);
  const groupingOptions = useMemo(() => availableGroupings(fieldsData), [fieldsData]);

  const [columns, setColumns] = useState<ColumnItem[]>([]);
  // The columns as this person arranged them last, from their settings. Nothing is laid out, and the address is
  // neither read nor written, until they answer: a default laid out first would be written into the address as a link
  // the moment they arrived, and a link wins over the saved arrangement.
  const { savedShown, settled: columnsSettled, save: saveShown } = usePeopleColumnsPreference(NAME_COLUMN_ID);
  const arrangedBySaved = useRef(false);
  const changeColumns = useCallback(
    (next: ColumnItem[]) => {
      arrangedBySaved.current = true;
      setColumns(next);
      void saveShown(next.filter((c) => c.checked).map((c) => c.id));
    },
    [saveShown],
  );

  useEffect(() => {
    if (!fieldsData || !columnsSettled) return;
    // The saved arrangement opens the table, unless a link already says which columns to show. Decided here, not in
    // the updater: React may run an updater twice, and the second run would see the flag already set.
    if (savedShown && !arrangedBySaved.current && !hasTableState(searchParams)) {
      arrangedBySaved.current = true;
      setColumns(arrangeColumns(defaultColumns(visibleFields, nameLabel), savedShown));
      return;
    }
    setColumns((prev) => {
      if (!prev.length) return defaultColumns(visibleFields, nameLabel);
      const byId = new Map(visibleFields.map((f) => [f.id, f]));
      const kept = prev.filter((c) => byId.has(c.id)).map((c) => ({ ...c, label: columnLabel(byId.get(c.id)!, nameLabel) }));
      const known = new Set(kept.map((c) => c.id));
      const added = visibleFields
        .filter((f) => !known.has(f.id))
        .map((f): ColumnItem => ({ id: f.id, label: columnLabel(f, nameLabel), checked: false, group: f.isSystem ? "system" : "other" }));
      return [...kept, ...added];
    });
    // `searchParams` is read for the first arrangement only; a later change of the address is not a reason to redo it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldsData, columnsSettled, visibleFields, nameLabel, savedShown]);

  const visibleColumns = useMemo(() => columns.filter((c) => c.checked), [columns]);
  const skillsFieldId = useSkillsFieldId(filters.length > 0);
  const skillsFilter = useMemo(() => skillsFilterOf(filters, skillsFieldId), [filters, skillsFieldId]);
  // Filtered by a skill, the table shows the Skills column after Team, so each row says why it is there.
  const skillsColumn = useMemo<PeopleColumn | null>(() => {
    if (!skillsFilter) return null;
    const known = columns.find((c) => c.id === skillsFilter.fieldId);
    return known ? { ...known, headerIcon: Idea01Icon } : null;
  }, [skillsFilter, columns]);
  // Before the fields arrive the titles are the default columns', so the skeleton has its titles and bars.
  const shownColumns = useMemo<PeopleColumn[]>(
    () =>
      columns.length > 0
        ? withSkillsColumn(visibleColumns, skillsColumn)
        : DEFAULT_COLUMNS.map((id) => ({
            id,
            label: id === NAME_COLUMN_ID ? nameLabel : tAccess(SYSTEM_FIELD_KEYS[id as keyof typeof SYSTEM_FIELD_KEYS]),
            checked: true,
          })),
    [columns.length, visibleColumns, skillsColumn, nameLabel, tAccess],
  );
  // The file has the columns on screen, the Skills one a filter brought included.
  const exportColumns = useMemo<ColumnItem[]>(() => {
    if (!skillsColumn || skillsColumn.checked) return columns;
    const shown = new Set(shownColumns.map((c) => c.id));
    return [
      ...shownColumns.map(({ id, label, group }) => ({ id, label, group, checked: true })),
      ...columns.filter((c) => !shown.has(c.id)),
    ];
  }, [columns, shownColumns, skillsColumn]);
  const selectedAttrFields = useMemo(
    () => shownColumns.filter((c) => c.id.startsWith("attr:")).map((c) => c.id),
    [shownColumns],
  );

  // ── The search ──
  const params = useMemo<Omit<UsersSearchRequest, "cursor">>(
    () => ({
      limit: PAGE_SIZE,
      q: qForApi ?? null,
      sortField: sort?.fieldId ?? null,
      sortDir: sort?.dir ?? null,
      selectedFields: selectedAttrFields.length ? selectedAttrFields : null,
      filters: filters.length ? filters : null,
      drafts: showDrafts ? "ONLY" : peopleHeld(filters),
      samples: isDemo && hideSamples ? "EXCLUDE" : null,
    }),
    [qForApi, sort?.fieldId, sort?.dir, selectedAttrFields, filters, showDrafts, isDemo, hideSamples],
  );

  // A link that carries filters is read once the fields arrive, and its words settle a moment later: nothing is asked
  // before both, or the whole company would be searched first and its rows shown under the link's name.
  const ready = (urlReady || !hasTableState(searchParams)) && (!linkQuery || debouncedQ === query.trim());
  useEffect(() => {
    if (linkQuery && debouncedQ === query.trim()) setLinkQuery(false);
  }, [linkQuery, debouncedQ, query]);

  const { items, isLoading, isPlaceholderData, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError } = usePeopleSearchInfinite(
    params,
    ready && grouping === null,
  );
  const {
    groups,
    isLoading: groupsLoading,
    error: groupsError,
    refetch: refetchGroups,
  } = usePeopleGroups(ready ? grouping : null, params);

  // Each group's loaded rows, so the header checkbox takes everybody on screen when the list is grouped.
  const [groupRows, setGroupRows] = useState<Record<string, string[]>>({});
  const onGroupRows = useCallback((key: string, ids: string[]) => {
    setGroupRows((prev) => (prev[key]?.join() === ids.join() ? prev : { ...prev, [key]: ids }));
  }, []);
  const loadedIds = useMemo(
    () => (grouping === null ? items.map((u) => u.id) : Array.from(new Set(Object.values(groupRows).flat()))),
    [grouping, items, groupRows],
  );

  // The N of "Select all N" — the backend's TABLE count, the set the edit will write. Asked once anybody is held, and
  // while noddo's panel is open, whose chip names it: "About: People · 20".
  const { open: assistantOpen } = useAssistant();
  const { data: matching } = usePeopleSearchCount(params, ready && (selectedIds.size > 0 || allMatching || assistantOpen));
  const matchingCount = matching?.count ?? null;
  useAssistantPageFacts({ count: matchingCount });
  const offerAllMatching = offersAllMatching(selectedIds, matchingCount, allMatching);

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // ── Views: "Everyone" is built in; the reader's own are stored, in their order ──
  const { data: views } = usePeopleViews();
  const savedViews = useMemo(() => views ?? [], [views]);
  const viewMutations = usePeopleViewMutations();
  const [activeView, setActiveView] = useState<string | null>(EVERYONE);
  const builtIns = useMemo<ViewPill<PeopleView>[]>(() => [{ id: EVERYONE, name: tCommon("savedViews.everyone") }], [tCommon]);
  const viewCounts = usePeopleViewCounts(
    useMemo(
      () => [
        { id: EVERYONE, filters: [] as FilterDTO[] },
        // Counted by what the view opens to: a filter on a field that is gone is dropped there too.
        ...savedViews.map((v) => ({
          id: v.id,
          filters: fieldsData ? applyPayload(v.payload ?? EMPTY_VIEW, visibleFields, fieldsData).filters : null,
        })),
      ],
      [savedViews, visibleFields, fieldsData],
    ),
    params.samples,
  );

  const tableDefaults = useMemo<TableStateDefaults>(
    () => ({
      columns: (savedShown ? arrangeColumns(defaultColumns(visibleFields, nameLabel), savedShown) : defaultColumns(visibleFields, nameLabel))
        .filter((c) => c.checked)
        .map((c) => c.id),
      sort: DEFAULT_SORT,
    }),
    [visibleFields, nameLabel, savedShown],
  );

  const changeGrouping = useCallback((next: PeopleGrouping | null) => {
    setGrouping(next);
    setCollapsed(NO_COLLAPSED);
  }, []);

  /**
   * Applies a definition — a view's or a link's — through `applyPayload`, which drops whatever this reader cannot use.
   * `hiddenByServer` is how many fields the backend took out of a saved view before sending it; either one is worth
   * the same short note.
   */
  const applyConfig = useCallback(
    (payload: ViewPayload, hiddenByServer = 0) => {
      const applied = applyPayload(payload, visibleFields, fieldsData);
      setColumns(applied.columns.map((c) => (c.id === NAME_COLUMN_ID ? { ...c, label: nameLabel } : c)));
      setFilters(applied.filters);
      setSort(applied.sort);
      changeGrouping(applied.grouping && groupingOptions.includes(applied.grouping) ? applied.grouping : null);
      if (applied.dropped + hiddenByServer > 0) explain(t("table.notice.fieldsHidden"));
    },
    [visibleFields, fieldsData, nameLabel, changeGrouping, groupingOptions, t],
  );

  const applyView = useCallback(
    (id: string) => {
      setActiveView(id);
      if (id === EVERYONE) {
        applyConfig({ columns: tableDefaults.columns, filters: [], sort: DEFAULT_SORT, grouping: null });
        return;
      }
      const view = savedViews.find((v) => v.id === id);
      if (view) applyConfig(view.payload, view.hiddenFieldCount ?? 0);
    },
    [applyConfig, savedViews, tableDefaults.columns],
  );

  // Editing the filters by hand detaches from the view whose filters they were (as the calendar).
  const changeFilters = useCallback((next: FilterDTO[]) => {
    setFilters(next);
    setActiveView(next.length === 0 ? EVERYONE : null);
  }, []);

  const saveView = (name: string) =>
    viewMutations.create.mutate(
      { name, payload: extractPayload(visibleColumns, filters, sort, grouping) },
      { onSuccess: (created) => setActiveView(created.id), onError: showError },
    );
  const renameView = (view: PeopleView, name: string) =>
    viewMutations.rename.mutate({ id: view.id, name }, { onError: showError });
  const deleteView = async (view: PeopleView) => {
    if ((await viewMutations.remove.hold(view)) && view.id === activeView) applyView(EVERYONE);
  };
  const reorderViews = (ids: string[]) => viewMutations.reorder.mutate(ids, { onError: showError });

  const toggleGroup = useCallback((key: string) => {
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  // ── The address follows the table: read when the field catalogue has arrived and whenever a link changes it, written
  // back as the table changes ──
  // `replaceState`, not a navigation: a history entry per keystroke would make Back useless.
  const urlReadRef = useRef(false);
  const [linkedView, setLinkedView] = useState<string | null>(null);
  // A link followed while already on the page (a skill in the search, the sidebar) changes the address without a new
  // page. The table's own writes come back the same way, in order, and are recognised here.
  const seenAddress = useRef<string | null>(null);
  const ownAddresses = useRef<string[]>([]);
  useEffect(() => {
    if (!fieldsData || !columnsSettled) return;
    const address = searchParams.toString();
    const first = !urlReadRef.current;
    if (!first && address === seenAddress.current) return;
    seenAddress.current = address;
    if (first) {
      urlReadRef.current = true;
      setUrlReady(true);
      if (!hasTableState(searchParams)) return;
    } else {
      const own = ownAddresses.current.indexOf(address);
      if (own >= 0) {
        ownAddresses.current.splice(0, own + 1);
        return;
      }
      ownAddresses.current = [];
    }
    const state = decodeTableState(searchParams);
    applyConfig(urlStateToPayload(state, tableDefaults));
    setQuery(state.q);
    setLinkQuery(true);
    setShowDrafts(state.drafts);
    setActiveView(state.view ?? (state.filters.length ? null : EVERYONE));
    setLinkedView(state.view);
  }, [fieldsData, columnsSettled, searchParams, applyConfig, tableDefaults]);

  // A link names a view by id: it is a pill only for its author; anybody else keeps the link's state and no pill.
  useEffect(() => {
    if (!linkedView || !views) return;
    if (!views.some((v) => v.id === linkedView)) setActiveView(null);
    setLinkedView(null);
  }, [linkedView, views]);

  const urlQuery = useMemo(
    () =>
      encodeTableState(
        {
          columns: visibleColumns.map((c) => c.id),
          filters,
          sort,
          q: debouncedQ,
          drafts: showDrafts,
          view: activeView === EVERYONE ? null : activeView,
          grouping,
        },
        tableDefaults,
      ),
    [visibleColumns, filters, sort, debouncedQ, showDrafts, activeView, grouping, tableDefaults],
  );

  useEffect(() => {
    if (!urlReady || !fieldsData) return;
    const next = encodeTableState(
      {
        columns: visibleColumns.map((c) => c.id),
        filters,
        sort,
        q: debouncedQ,
        drafts: showDrafts,
        view: activeView === EVERYONE ? null : activeView,
        grouping,
      },
      tableDefaults,
      new URLSearchParams(window.location.search),
    );
    const current = window.location.search.replace(/^\?/, "");
    if (next === current) return;
    ownAddresses.current.push(next);
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${next ? `?${next}` : ""}`);
  }, [urlReady, fieldsData, visibleColumns, filters, sort, debouncedQ, showDrafts, activeView, grouping, tableDefaults]);

  // ── Bulk actions ──
  const [bulkOpen, setBulkOpen] = useState(false);
  const [requestManyOpen, setRequestManyOpen] = useState(false);
  const [requestDetailsFrom, setRequestDetailsFrom] = useState<string[] | null>(null);
  const bulkTarget: BulkEditTarget = bulkTargetFor(allMatching, selectedIds, {
    filters,
    q: params.q,
    drafts: params.drafts,
    samples: params.samples,
  });
  const heldCount = heldCountFor(allMatching, selectedIds, matchingCount);
  const askAboutSelected = useAskAboutSelection("people", heldCount, allMatching ? undefined : [...selectedIds]);

  const activeName =
    activeView === null ? null : [...builtIns, ...savedViews].find((v) => v.id === activeView)?.name ?? null;

  const actions = (
    <>
      <ShareViewButton
        href={() => `${pathname}${urlQuery ? `?${urlQuery}` : ""}`}
        name={activeName}
        description={t("views.shareKeeps")}
      >
        {activeName ? <ShareViewPill name={activeName} /> : null}
        <ShareFilterChips fields={fieldsData} filters={filters} />
      </ShareViewButton>
      <PermissionGate resource="PEOPLE.PROFILE" action="EDIT">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="secondary" size="icon" aria-label={tCommon("actions.moreActions")}>
              <Icon icon={MoreHorizontalIcon} size="sm" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-50">
            <DropdownMenuItem onSelect={() => setExportOpen(true)}>
              <Icon icon={Download04Icon} size="sm" />
              {t("page.exportTable")}
            </DropdownMenuItem>
            {addsPeople && (
              <DropdownMenuItem asChild>
                <Link href="/settings/general/import" className="no-underline">
                  <Icon icon={Upload01Icon} size="sm" />
                  {t("page.importPeople")}
                </Link>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </PermissionGate>
      <PermissionGate resource="PEOPLE.PROFILE" action="MANAGE" scope="COMPANY">
        <Button glyph="add" type="button" onClick={() => setAddPersonOpen(true)}>
          {t("addPerson.title")}
        </Button>
      </PermissionGate>
    </>
  );

  const shownIds = useMemo(() => shownSelection(allMatching, loadedIds, selectedIds), [allMatching, loadedIds, selectedIds]);
  // Unticking one row of the whole set goes back to the rows on screen, less that one.
  const toggleShown = useCallback(
    (id: string, checked: boolean) => {
      if (allMatching) setSelectedIds(new Set(loadedIds));
      toggleOne(id, checked);
    },
    [allMatching, loadedIds, toggleOne],
  );

  // Below every hook on purpose: an early return here would render fewer hooks than the previous
  // pass and break their order. A refusal is still an answer, so it gets a screen, not a crash.
  const retry = () => {
    if (fieldsError) void refetchFields();
    if (grouping === null) void refetch();
    else refetchGroups();
  };
  const listError = grouping === null ? error : groupsError;
  // A next page or a re-read that failed leaves the rows already here on screen.
  const keepsRows = grouping === null && items.length > 0 && !(error instanceof ForbiddenError);
  const failure = (keepsRows ? null : listError) ?? (fieldsData ? null : fieldsError);
  if (failure instanceof ForbiddenError) return <OrganizationNoAccess />;

  // An empty list kept on screen while the next answer is fetched says nothing about that answer.
  const flatLoading = isLoading || (isPlaceholderData && items.length === 0);
  const loading = fieldsLoading || !columnsSettled || (grouping === null ? flatLoading || (!ready && items.length === 0) : groupsLoading || !ready);
  const empty = !loading && (grouping === null ? items.length === 0 : groups.length === 0);
  const nobodyYet = empty && !qForApi && filters.length === 0 && !showDrafts;

  // The states sit in the free area under the column titles.
  const overlay = failure ? (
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
  ) : empty ? (
    qForApi ? (
      <EmptyState fill scene="no-results" title={t("states.noResultsTitle")} description={t("states.noResultsHint")} />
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
    ) : nobodyYet ? (
      <EmptyState
        fill
        scene="people"
        title={t("table.empty.title")}
        description={t("table.empty.description")}
        action={
          <PermissionGate resource="PEOPLE.PROFILE" action="MANAGE" scope="COMPANY">
            <Button glyph="add" type="button" onClick={() => setAddPersonOpen(true)}>
              {t("addPerson.title")}
            </Button>
          </PermissionGate>
        }
      />
    ) : (
      <EmptyState fill scene="no-results" title={t("states.noResultsTitle")} description="" />
    )
  ) : undefined;

  const allLoadedHeld = loadedIds.length > 0 && loadedIds.every((id) => shownIds.has(id));
  const someLoadedHeld = !allLoadedHeld && loadedIds.some((id) => shownIds.has(id));

  return (
    <OrganizationFrame actions={actions}>
      <div className="mt-9 flex-none">
        <ViewsRow
          builtIns={builtIns}
          views={savedViews}
          activeId={activeView}
          counts={viewCounts}
          onPick={applyView}
          onSave={worksOnPeople ? saveView : undefined}
          onRename={renameView}
          onDelete={(view) => void deleteView(view)}
          onReorder={reorderViews}
          offerSave={filters.length > 0}
          busy={viewMutations.create.isPending || viewMutations.remove.isPending || viewMutations.rename.isPending}
        />
      </div>

      {/* While people are picked, the Documents bar takes the toolbar's place; its slot keeps the toolbar's last
          height, so a wrapped toolbar giving way does not move the rows under the pointer. */}
      <div className="mt-5 flex-none">
        {heldCount > 0 ? (
          <div style={toolbarHeight ? { minHeight: toolbarHeight } : undefined}>
            <SelectionBar
              lead="checkbox"
              count={heldCount}
              onClear={clearSelection}
              onAskNoddo={askAboutSelected}
              offerAsk
              label={allMatching ? t("table.selection.allSelected", { count: matchingCount ?? heldCount }) : undefined}
              extra={
                offerAllMatching && !allMatching ? (
                  <button
                    type="button"
                    onClick={() => setAllMatching(true)}
                    className="text-body font-medium text-accent-text underline-offset-2 hover:underline"
                  >
                    {t("table.selection.selectAllMatching", { count: matchingCount ?? 0 })}
                  </button>
                ) : allMatching ? (
                  <button
                    type="button"
                    onClick={clearSelection}
                    className="text-body font-medium text-accent-text underline-offset-2 hover:underline"
                  >
                    {t("table.selection.clearSelection")}
                  </button>
                ) : null
              }
              actions={[
                { key: "edit", label: tCommon("actions.edit"), icon: PencilEdit02Icon, onClick: () => setBulkOpen(true) },
                // Ask everyone picked to upload a document — offered to those who may edit others' documents.
                ...(canRequestDocuments
                  ? [{ key: "request", label: tSigning("requests.documents"), icon: File01Icon, onClick: () => setRequestManyOpen(true) }]
                  : []),
                // Named people only: who has what empty is counted for each of them.
                ...(allMatching || !worksOnPeople
                  ? []
                  : [{ key: "details", label: tChanges("request.title"), icon: UserQuestion01Icon, onClick: () => setRequestDetailsFrom([...selectedIds]) }]),
              ]}
            />
          </div>
        ) : (
          <div ref={toolbarRef}>
            <PeopleTopbar
              query={query}
              onQueryChangeAction={setQuery}
              columns={columns}
              onColumnsChangeAction={changeColumns}
              canChooseColumns={worksOnPeople}
              filters={filters}
              onFiltersChangeAction={changeFilters}
              fields={fieldsData ?? []}
              grouping={grouping}
              groupingOptions={groupingOptions}
              groupingLoading={fieldsLoading}
              onGroupingChangeAction={changeGrouping}
              drafts={{ count: draftCount?.count, showing: showDrafts, onChange: setShowDrafts }}
              samples={isDemo ? { hiding: hideSamples, onChange: setHideSamples } : undefined}
            />
          </div>
        )}
      </div>

      {/* Full width between the page's edges and down to its foot. */}
      <div className="-mx-(--page-padding-narrow) -mb-(--page-padding-y) mt-5 flex min-h-0 flex-1 flex-col xl:-mx-(--page-padding)">
        <PeopleSkillsFilterContext.Provider value={skillsFilter}>
        <PeopleSelectableContext.Provider value={worksOnPeople}>
        {grouping === null ? (
          <PeopleTable
            data={items}
            isLoading={loading}
            hasMore={Boolean(hasNextPage)}
            isLoadingMore={isFetchingNextPage}
            onLoadMore={loadMore}
            sort={sort}
            onSortChange={setSort}
            selectedIds={shownIds}
            onToggleOne={toggleShown}
            onToggleAllOnPage={toggleAll}
            fieldsMeta={fieldsData ?? []}
            visibleColumns={shownColumns}
            overlay={overlay}
            foot={
              keepsRows && error ? (
                <ErrorState compact error={error} onRetry={() => void (isFetchNextPageError ? fetchNextPage() : refetch())} />
              ) : undefined
            }
          />
        ) : (
          <PeopleGrid
            visibleColumns={shownColumns}
            fieldsMeta={fieldsData ?? []}
            sort={sort}
            onSortChange={setSort}
            headerChecked={allLoadedHeld ? true : someLoadedHeld ? "indeterminate" : false}
            onToggleAll={(checked) => toggleAll(loadedIds, checked)}
            headerDisabled={loadedIds.length === 0}
            overlay={loading ? undefined : overlay}
            loading={loading}
          >
            {loading ? (
              Array.from({ length: 12 }).map((_, i) => <PeopleSkeletonRow key={i} index={i} visibleColumns={shownColumns} />)
            ) : (
              <PeopleGroupedRows
                grouping={grouping}
                groups={groups}
                params={params}
                visibleColumns={shownColumns}
                fieldsMeta={fieldsData ?? []}
                selectedIds={shownIds}
                onToggleOne={toggleShown}
                collapsed={collapsed}
                onToggleGroup={toggleGroup}
                onRows={onGroupRows}
              />
            )}
          </PeopleGrid>
        )}
        </PeopleSelectableContext.Provider>
        </PeopleSkillsFilterContext.Provider>
      </div>

      <BulkEditModal
        isOpen={bulkOpen}
        onClose={() => setBulkOpen(false)}
        target={bulkTarget}
        count={heldCount}
        fields={fieldsData ?? []}
        onApplied={clearSelection}
      />

      {requestDetailsFrom && <RequestDetailsWindow userIds={requestDetailsFrom} onCloseAction={() => setRequestDetailsFrom(null)} />}

      {requestManyOpen && (
        <RequestManyDialog
          target={bulkTarget.kind === "ids"
            ? bulkTarget
            : {
                kind: "segment",
                filters: bulkTarget.filters,
                q: bulkTarget.q ?? null,
                drafts: bulkTarget.drafts ?? null,
                samples: bulkTarget.samples ?? null,
              }}
          count={heldCount}
          onCloseAction={() => setRequestManyOpen(false)}
        />
      )}

      <PeopleExport
        open={exportOpen}
        onOpenChange={setExportOpen}
        columns={exportColumns}
        filters={filters}
        query={query}
        drafts={params.drafts}
        hidingSamples={params.samples === "EXCLUDE"}
        sort={sort}
      />

      <AddPersonModal open={addPersonOpen} onCloseAction={() => setAddPersonOpen(false)} />
    </OrganizationFrame>
  );
};

export default PeopleTableContainer;
