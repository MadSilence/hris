"use client";

import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Checkbox } from "@/components/desact/checkbox";
import { useRowWindow } from "@/components/ui/DataTable";
import { useMeasuredColumns } from "@/components/ui/FittedColumns";
import { ListMotion } from "@/components/ui/ListMotion";
import { cn } from "@/lib/cn";
import { displayName } from "@/models/user/personName";
import type { UsersSearchItemDTO } from "@/models/user/fields";
import type { FieldMeta } from "@/components/modules/organization/components/PeopleTopbar";
import { sortKeyForColumn } from "@/components/modules/organization/components/PeopleTable/peopleSort";
import {
  CHECK_TRACK,
  columnIcon,
  gridMinWidth,
  gridTemplate,
} from "@/components/modules/organization/components/PeopleTable/peopleColumns";
import { NAME_COLUMN } from "@/components/modules/organization/components/PeopleTable/nameColumn";
import {
  PeopleCell,
  profileHref,
} from "@/components/modules/organization/components/PeopleTable/PeopleCell";

/**
 * Whether people can be picked here. Picking leads only to editing many at once, so a reader who may edit nobody sees
 * the plain list: Name is then the first cell of every row, with no empty place before it.
 */
export const PeopleSelectableContext = React.createContext(true);

type SortDir = "asc" | "desc";
type SortState = { fieldId: string; dir: SortDir } | null;
type Row = UsersSearchItemDTO;

export type PeopleColumn = {
  id: string;
  label: string;
  checked: boolean;
  group?: "system" | "other";
  /** A column whose meaning its id cannot say — Skills is a company field, not a system one. */
  headerIcon?: IconSvgElement;
};

/** Every row reads the grid's columns from the table, so the titles and the rows always agree. */
const COLUMNS = "var(--people-columns)";

/**
 * The People table: one CSS grid per row (`peopleColumns.ts`), drawn by `.people-grid` in `globals.css`. The titles
 * stay on top while the list scrolls; a narrow window scrolls sideways with the checkbox and Name held.
 */
export const PeopleGrid: React.FC<{
  visibleColumns: PeopleColumn[];
  fieldsMeta?: FieldMeta[];
  sort?: SortState;
  onSortChange?: (next: SortState) => void;
  /** The header checkbox: the rows loaded, ticked, partly ticked. */
  headerChecked?: boolean | "indeterminate";
  onToggleAll?: (checked: boolean) => void;
  headerDisabled?: boolean;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
  /** Instead of rows: a state centred in the free area under the column titles. */
  overlay?: React.ReactNode;
  /** The rows' data: a new one measures the columns afresh; the same one only lets them grow. */
  measureKey?: unknown;
  /**
   * Skeleton rows instead of people: the columns keep their likely widths, since the titles alone measure narrower
   * than the rows that replace them and every column would jump when they land.
   */
  loading?: boolean;
  children?: React.ReactNode;
}> = ({
  visibleColumns,
  fieldsMeta,
  sort = null,
  onSortChange,
  headerChecked = false,
  onToggleAll,
  headerDisabled,
  scrollRef,
  overlay,
  measureKey,
  loading = false,
  children,
}) => {
  const t = useTranslations("organization");
  const selectable = React.useContext(PeopleSelectableContext);
  const ownRef = useRef<HTMLDivElement | null>(null);
  const setRef = useCallback(
    (el: HTMLDivElement | null) => {
      ownRef.current = el;
      if (scrollRef) (scrollRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
    },
    [scrollRef],
  );

  // The checkbox and Name paint the page behind themselves only while something is scrolled under them; the right
  // edge fades while there is more of the table past it.
  useEffect(() => {
    const el = ownRef.current;
    if (!el) return;
    const update = () => {
      el.toggleAttribute("data-scrolled-x", el.scrollLeft > 0);
      el.toggleAttribute("data-more-x", el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    resize?.observe(el);
    if (el.firstElementChild) resize?.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", update);
      resize?.disconnect();
    };
  }, []);

  const metaById = useMemo(() => new Map((fieldsMeta ?? []).map((f) => [f.id, f])), [fieldsMeta]);
  const ids = visibleColumns.map((c) => c.id);
  const widths = useMeasuredColumns(ownRef, [...(selectable ? [{ id: "", fixed: CHECK_TRACK.css }] : []), ...ids.map((id) => ({ id }))], measureKey, children);
  const template = gridTemplate(ids, selectable, loading ? undefined : widths);
  // Name and the checkbox are held only while Name is the first column, which is where it belongs.
  const nameFirst = ids[0] === NAME_COLUMN;

  // As Documents: a title toggles A–Z / Z–A; another column starts at A–Z.
  const toggleSort = (sortKey: string) =>
    onSortChange?.({ fieldId: sortKey, dir: sort?.fieldId === sortKey && sort.dir === "asc" ? "desc" : "asc" });

  return (
    <div
      ref={setRef}
      role="table"
      aria-label={t("layout.people.title")}
      className="people-grid scroll-thumb @container relative flex min-h-0 flex-1 flex-col overflow-auto"
      style={{ "--people-columns": template } as React.CSSProperties}
    >
      <div
        className="flex min-h-full flex-col"
        style={{ minWidth: `calc(${gridMinWidth(ids, selectable, loading ? undefined : widths)}px + 2 * var(--edge))` }}
      >
        <div role="row" data-grid-row="head" style={{ gridTemplateColumns: COLUMNS }}>
          {selectable && (
            <span role="columnheader" className="flex items-center justify-center" data-sticky={nameFirst ? "check" : undefined}>
              <Checkbox
                checked={headerChecked}
                onCheckedChange={(checked) => onToggleAll?.(checked === true)}
                aria-label={t("table.selectAll")}
                disabled={headerDisabled}
              />
            </span>
          )}
          {visibleColumns.map((column) => {
            const sortKey = sortKeyForColumn(column.id, metaById.get(column.id));
            const active = !!sort && !!sortKey && sort.fieldId === sortKey;
            const title = (
              <>
                <Icon icon={column.headerIcon ?? columnIcon(column.id)} size="sm" className="size-3.5 shrink-0" />
                <span className="truncate">{column.label}</span>
                {active ? (
                  <Icon icon={sort.dir === "asc" ? ArrowUp01Icon : ArrowDown01Icon} size="sm" className="size-3.5 shrink-0" />
                ) : sortKey ? (
                  <Icon
                    icon={ArrowUp01Icon}
                    size="sm"
                    className="size-3.5 shrink-0 text-tertiary opacity-0 group-hover/head:opacity-100"
                  />
                ) : null}
              </>
            );
            return (
              <span
                key={column.id}
                role="columnheader"
                aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
                data-sticky={nameFirst && column.id === NAME_COLUMN ? "name" : undefined}
                className={cn(
                  "group/head flex h-full items-center gap-1.5 text-label whitespace-nowrap",
                  !sortKey && "px-3",
                  active ? "text-primary" : "text-tertiary",
                )}
              >
                {sortKey ? (
                  <button
                    type="button"
                    onClick={() => toggleSort(sortKey)}
                    className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-1.5 px-3 outline-none select-none hover:text-secondary focus-visible:shadow-focus"
                  >
                    {title}
                  </button>
                ) : (
                  title
                )}
              </span>
            );
          })}
        </div>

        {overlay ? (
          // Sticky to the left edge and as wide as the window, so a state is centred in what the reader sees.
          <div className="sticky left-0 flex min-h-0 w-[100cqw] flex-1 flex-col">{overlay}</div>
        ) : (
          <div role="rowgroup">{children}</div>
        )}
      </div>
    </div>
  );
};

/** One person's row; a click on the row opens the profile, the checkbox and links keep their own. */
export const PeopleRow = React.memo(React.forwardRef<
  HTMLDivElement,
  {
    row: Row;
    visibleColumns: PeopleColumn[];
    metaById: Map<string, FieldMeta>;
    checked: boolean;
    onToggle?: (id: string, checked: boolean) => void;
  }
>(({ row, visibleColumns, metaById, checked, onToggle }, ref) => {
  const t = useTranslations("organization");
  const selectable = React.useContext(PeopleSelectableContext);
  const router = useRouter();
  const ids = visibleColumns.map((c) => c.id);
  const nameFirst = ids[0] === NAME_COLUMN;
  return (
    <div
      ref={ref}
      role="row"
      data-row={row.id}
      data-grid-row="body"
      data-selected={checked || undefined}
      className="group/row cursor-pointer"
      style={{ gridTemplateColumns: COLUMNS }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a,button,[data-check]")) return;
        router.push(profileHref(row.id));
      }}
    >
      {selectable && (
        <span role="cell" data-check="" className="flex items-center justify-center" data-sticky={nameFirst ? "check" : undefined}>
          <Checkbox
            checked={checked}
            onCheckedChange={(v) => onToggle?.(row.id, v === true)}
            aria-label={t("table.selectRow", { name: displayName(row) || row.email || "" })}
          />
        </span>
      )}
      {visibleColumns.map((column) => (
        <span
          key={column.id}
          role="cell"
          data-col={column.id === NAME_COLUMN ? "name" : undefined}
          data-sticky={nameFirst && column.id === NAME_COLUMN ? "name" : undefined}
          className="flex min-w-0 items-center px-3 text-body text-primary"
        >
          <PeopleCell row={row} colId={column.id} meta={metaById.get(column.id)} />
        </span>
      ))}
    </div>
  );
}));
PeopleRow.displayName = "PeopleRow";

const BAR = "h-2.5 shimmer rounded-pill bg-mist";
const SKELETON_BARS = ["w-30", "w-20", "w-18", "w-24", "w-16"];

/** A row while the list loads: the checkbox, a circle and a bar in Name and Manager, a pill in Status, a bar elsewhere. */
export const PeopleSkeletonRow: React.FC<{ visibleColumns: PeopleColumn[]; index: number }> = ({ visibleColumns, index }) => {
  const ids = visibleColumns.map((c) => c.id);
  const selectable = React.useContext(PeopleSelectableContext);
  return (
    <div data-grid-row="body" aria-hidden style={{ gridTemplateColumns: COLUMNS }}>
      {selectable && (
        <span className="flex items-center justify-center">
          <span className="block size-4 rounded-glyph border-[1.5px] border-strong bg-card" />
        </span>
      )}
      {ids.map((id, col) => (
        <span key={id} className="flex items-center gap-2.5 px-3">
          {id === NAME_COLUMN || id === "sys:manager" ? (
            <span className={cn("shrink-0 shimmer rounded-pill bg-mist", id === NAME_COLUMN ? "size-7" : "size-5")} />
          ) : null}
          {id === "sys:status" ? (
            <span className="h-5 w-16 shimmer rounded-pill bg-mist" />
          ) : (
            <span className={cn(BAR, SKELETON_BARS[(index + col) % SKELETON_BARS.length])} />
          )}
        </span>
      ))}
    </div>
  );
};

type PeopleTableProps = {
  data?: Row[];
  isLoading?: boolean;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  sort?: SortState;
  onSortChange?: (next: SortState) => void;
  selectedIds?: Set<string>;
  onToggleOne?: (id: string, checked: boolean) => void;
  onToggleAllOnPage?: (ids: string[], checked: boolean) => void;
  fieldsMeta?: FieldMeta[];
  visibleColumns: PeopleColumn[];
  /** Instead of rows: the empty, no-results, no-match or error state. */
  overlay?: React.ReactNode;
  /** Under the rows: what went wrong reading more of them. */
  foot?: React.ReactNode;
  /** The search, the filters and the sorting the rows were read by. */
  view?: string;
};

const NO_SELECTION: Set<string> = new Set();

/** The flat list: every row of the search, paged endlessly. The grouped list is `PeopleGroupedRows` in the same grid. */
export default function PeopleTable({
  data = [],
  isLoading = false,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  sort = { fieldId: "first_name", dir: "asc" },
  onSortChange,
  selectedIds = NO_SELECTION,
  onToggleOne,
  onToggleAllOnPage,
  fieldsMeta,
  visibleColumns,
  overlay,
  foot,
  view = "",
}: PeopleTableProps) {
  const metaById = useMemo(() => new Map((fieldsMeta ?? []).map((f) => [f.id, f])), [fieldsMeta]);
  const pageIds = useMemo(() => data.map((r) => r.id), [data]);
  const allChecked = pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id));
  const someChecked = !allChecked && pageIds.some((id) => selectedIds.has(id));

  // Infinite scroll: load the next page when the sentinel nears the bottom of the scroll area.
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = scrollRef.current;
    const target = sentinelRef.current;
    if (!root || !target || !hasMore || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver((entries) => entries[0]?.isIntersecting && onLoadMore?.(), {
      root,
      rootMargin: "300px",
    });
    obs.observe(target);
    return () => obs.disconnect();
    // `isLoading`: the skeleton has no sentinel, and the people can arrive before it goes.
  }, [hasMore, onLoadMore, data.length, isLoading, foot]);

  // Only the rows near the viewport are drawn once a long list has been scrolled far.
  const rows = useRowWindow(data.length, scrollRef);

  return (
    <PeopleGrid
      visibleColumns={visibleColumns}
      fieldsMeta={fieldsMeta}
      sort={sort}
      onSortChange={onSortChange}
      headerChecked={allChecked ? true : someChecked ? "indeterminate" : false}
      onToggleAll={(checked) => onToggleAllOnPage?.(pageIds, checked)}
      headerDisabled={pageIds.length === 0}
      scrollRef={scrollRef}
      overlay={isLoading ? undefined : overlay}
      measureKey={data}
      loading={isLoading}
    >
      {isLoading ? (
        Array.from({ length: 12 }).map((_, i) => <PeopleSkeletonRow key={i} index={i} visibleColumns={visibleColumns} />)
      ) : (
        <>
          <ListMotion list={scrollRef} view={`${view} ${rows.start} ${rows.end - data.length} ${isLoadingMore}`} />
          {rows.before > 0 ? <div aria-hidden style={{ height: rows.before }} /> : null}
          {data.slice(rows.start, rows.end).map((row, i) => (
            <PeopleRow
              key={row.id}
              ref={i === 0 ? rows.measure : undefined}
              row={row}
              visibleColumns={visibleColumns}
              metaById={metaById}
              checked={selectedIds.has(row.id)}
              onToggle={onToggleOne}
            />
          ))}
          {rows.after > 0 ? <div aria-hidden style={{ height: rows.after }} /> : null}
          {foot ? <div className="sticky left-0 w-[100cqw]">{foot}</div> : <div ref={sentinelRef} />}
          {isLoadingMore ? <PeopleSkeletonRow index={1} visibleColumns={visibleColumns} /> : null}
        </>
      )}
    </PeopleGrid>
  );
}
