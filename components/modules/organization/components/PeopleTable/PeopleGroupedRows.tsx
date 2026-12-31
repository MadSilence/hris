"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { ErrorState } from "@/components/feedback/ErrorState";
import { GroupBandLabel, GROUPING_FIELD_ID, bandTitle, type PeopleGrouping } from "@/components/ui/Grouping";
import type { FilterDTO, ReferenceValueSource, UsersSearchRequest } from "@/models/user/fields";
import { REFERENCE_OPTIONS_QK } from "@/components/hooks/useReferenceOptions";
import type { FieldMeta } from "@/components/modules/organization/components/PeopleTopbar";
import { usePeopleSearchInfinite } from "@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearchInfinite";
import { PEOPLE_SEARCH_QK } from "@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearch";
import {
  PeopleRow,
  PeopleSkeletonRow,
  type PeopleColumn,
} from "@/components/modules/organization/components/PeopleTable/PeopleTable";
import { compareNames } from "@/lib/compareNames";

/** A group of the list: one value of the dimension, or `id: null` — the people with none ("No team"). */
export type PeopleGroup = { key: string; id: string | null; name: string | null; filter: FilterDTO | null };

/**
 * The condition that narrows the search to one group. Team is many-valued ("has any"), department and office are one
 * value ("in"); the "no value" group is "not any of them", the people without one included — and, with no value in
 * the catalogue at all, everybody (null: no condition).
 */
export const groupFilter = (grouping: PeopleGrouping, id: string | null, allIds: string[]): FilterDTO | null => {
  const field = GROUPING_FIELD_ID[grouping];
  const many = grouping === "TEAM";
  if (id !== null) return { field, op: many ? "has_any" : "in", values: [id] };
  if (allIds.length === 0) return null;
  return { field, op: many ? "not_has_any" : "not_in", values: allIds, includeEmpty: true };
};

/** The catalogue behind each dimension: whoever changes it refreshes the bands with it. */
const GROUPING_SOURCE: Record<PeopleGrouping, ReferenceValueSource> = { DEPARTMENT: "departments", TEAM: "teams", OFFICE: "offices" };

type SearchParams = Omit<UsersSearchRequest, "cursor">;

/** One value of the dimension, as `GET /users/group-options` names it. */
type GroupOption = { id: string; name: string };
type GroupCount = { id: string | null; count: number };

/**
 * The groups of a grouped list, each counted under the table's search and filters; empty groups left out. Values come
 * from `GET /users/group-options`, not the settings catalogues somebody with All employees alone may not read. A failed read is the
 * list's error, never an empty catalogue.
 */
export const usePeopleGroups = (grouping: PeopleGrouping | null, params: SearchParams) => {
  const { internalApiClient } = useAppDataContext();
  const queryClient = useQueryClient();
  const catalog = useQuery<GroupOption[]>({
    queryKey: [REFERENCE_OPTIONS_QK, grouping ? GROUPING_SOURCE[grouping] : null, grouping],
    enabled: grouping !== null,
    staleTime: 5 * 60 * 1000,
    queryFn: () => internalApiClient.get<GroupOption[]>(`/users/group-options?by=${grouping}`),
  });
  const options = catalog.data;

  // One read for every band, however many departments there are.
  const body = {
    q: params.q ?? null,
    filters: params.filters?.length ? params.filters : null,
    drafts: params.drafts ?? null,
    samples: params.samples ?? null,
  };
  const counts = useQuery<GroupCount[]>({
    queryKey: [PEOPLE_SEARCH_QK, "count", "groups", grouping, body],
    enabled: grouping !== null,
    staleTime: 30_000,
    queryFn: () => internalApiClient.query<GroupCount[]>(`/users/search/group-counts?by=${grouping}`, body),
  });

  const isLoading = grouping !== null && (catalog.isLoading || counts.isLoading);
  const error = (options ? null : catalog.error) ?? (counts.data ? null : counts.error);
  const shown = useMemo<(PeopleGroup & { count: number })[]>(() => {
    if (!grouping || !options || !counts.data) return [];
    const allIds = options.map((o) => o.id);
    const known = new Set(allIds);
    const totals = new Map<string | null, number>();
    // A value newer than the names here is among the people with none, as that band's own filter reads them.
    for (const { id, count } of counts.data) {
      const key = id !== null && known.has(id) ? id : null;
      totals.set(key, (totals.get(key) ?? 0) + count);
    }
    const named = [...options]
      .sort((a, b) => compareNames(a.name, b.name))
      .map((o) => ({ key: o.id, id: o.id, name: o.name, filter: groupFilter(grouping, o.id, allIds), count: totals.get(o.id) ?? 0 }));
    const none = { key: "__none__", id: null, name: null, filter: groupFilter(grouping, null, allIds), count: totals.get(null) ?? 0 };
    return [...named, none].filter((group) => group.count > 0);
  }, [grouping, options, counts.data]);

  // The bands stay while a new search is counted, as the flat list keeps its rows.
  const [last, setLast] = useState<{ grouping: PeopleGrouping | null; groups: typeof shown }>({ grouping: null, groups: [] });
  useEffect(() => {
    if (!isLoading && !error) setLast({ grouping, groups: shown });
  }, [isLoading, error, grouping, shown]);
  const kept = isLoading && grouping !== null && last.grouping === grouping && last.groups.length > 0 ? last.groups : null;

  const refetch = () => {
    if (catalog.error) void catalog.refetch();
    void queryClient.refetchQueries({ queryKey: [PEOPLE_SEARCH_QK, "count"], type: "active" });
  };
  return { groups: kept ?? shown, isLoading: isLoading && !kept, error, refetch };
};

type Props = {
  grouping: PeopleGrouping;
  groups: (PeopleGroup & { count: number })[];
  params: SearchParams;
  visibleColumns: PeopleColumn[];
  fieldsMeta?: FieldMeta[];
  selectedIds: Set<string>;
  onToggleOne: (id: string, checked: boolean) => void;
  collapsed: ReadonlySet<string>;
  onToggleGroup: (key: string) => void;
  /** Each group's loaded rows, so the header checkbox can take everybody on screen. */
  onRows: (key: string, ids: string[]) => void;
};

/** A grouped list's body: one band per group, each paging its own people. */
export const PeopleGroupedRows: React.FC<Props> = ({ groups, ...rest }) => (
  <>
    {groups.map((group) => (
      <PeopleGroupSection key={group.key} group={group} {...rest} />
    ))}
  </>
);

const PeopleGroupSection: React.FC<Omit<Props, "groups"> & { group: PeopleGroup & { count: number } }> = ({
  grouping,
  group,
  params,
  visibleColumns,
  fieldsMeta,
  selectedIds,
  onToggleOne,
  collapsed,
  onToggleGroup,
  onRows,
}) => {
  const tCommon = useTranslations("common");
  const isCollapsed = collapsed.has(group.key);
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [nearScreen, setNearScreen] = useState(false);

  // A group loads once it comes within a screen of the viewport, and stays loaded: forty open groups would otherwise
  // fire forty searches the moment the list is grouped.
  useEffect(() => {
    if (nearScreen) return;
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setNearScreen(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNearScreen(true), {
      root: node.closest(".people-grid"),
      rootMargin: "400px 0px",
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [nearScreen]);

  const groupParams = useMemo<SearchParams>(
    () => {
      const filters = [...(params.filters ?? []), ...(group.filter ? [group.filter] : [])];
      return { ...params, filters: filters.length ? filters : null };
    },
    [params, group.filter],
  );
  const { items, isLoading, error, refetch, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = usePeopleSearchInfinite(
    groupParams,
    !isCollapsed && nearScreen,
  );

  const ids = useMemo(() => items.map((r) => r.id), [items]);
  useEffect(() => {
    onRows(group.key, isCollapsed ? [] : ids);
    return () => onRows(group.key, []);
  }, [onRows, group.key, ids, isCollapsed]);

  // The next page of this group follows the scroll.
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const node = sentinelRef.current;
    if (isCollapsed || !node || !hasNextPage || isFetchingNextPage || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && void fetchNextPage(), {
      root: node.closest(".people-grid"),
      rootMargin: "200px 0px",
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [isCollapsed, hasNextPage, isFetchingNextPage, fetchNextPage, error]);

  const metaById = useMemo(() => new Map((fieldsMeta ?? []).map((f) => [f.id, f])), [fieldsMeta]);
  const title = bandTitle(tCommon, grouping, group.id, group.name);
  const waiting = !isCollapsed && (!nearScreen || (isLoading && items.length === 0));

  return (
    <div ref={sectionRef} role="rowgroup" aria-label={title} data-grid-section="" data-collapsed={isCollapsed || undefined}>
      <button
        type="button"
        data-grid-band=""
        aria-expanded={!isCollapsed}
        onClick={() => onToggleGroup(group.key)}
        className="text-left outline-none focus-visible:shadow-focus"
      >
        <GroupBandLabel title={title} count={group.count} collapsed={isCollapsed} />
      </button>
      {isCollapsed ? null : error && items.length === 0 ? (
        <div className="sticky left-0 w-[100cqw]">
          <ErrorState compact error={error} onRetry={() => void refetch()} />
        </div>
      ) : waiting ? (
        Array.from({ length: Math.max(1, Math.min(group.count, 5)) }).map((_, i) => (
          <PeopleSkeletonRow key={i} index={i} visibleColumns={visibleColumns} />
        ))
      ) : (
        <>
          {items.map((row) => (
            <PeopleRow
              key={row.id}
              row={row}
              visibleColumns={visibleColumns}
              metaById={metaById}
              checked={selectedIds.has(row.id)}
              onToggle={onToggleOne}
            />
          ))}
          {error ? (
            <div className="sticky left-0 w-[100cqw]">
              <ErrorState compact error={error} onRetry={() => void (isFetchNextPageError ? fetchNextPage() : refetch())} />
            </div>
          ) : hasNextPage ? (
            <div ref={sentinelRef}>
              {isFetchingNextPage ? <PeopleSkeletonRow index={1} visibleColumns={visibleColumns} /> : <div className="h-px" />}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
};
