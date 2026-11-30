"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { Checkbox } from "@/components/desact/checkbox";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, } from "@/components/desact/table";
import { SampleBadge } from "@/components/modules/demo";
import { Badge } from "@/components/desact/badge";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { PeopleTableSkeleton } from "@/components/modules/organization/components/PeopleTable/PeopleTableSkeleton";
import { useDisplayLanguage, useDisplayLocale, useShortDates } from "@/lib/date";
import { AttributeType } from "@/models/attribute/AttributeType";
import { catalogLabel } from "@/models/attribute/managedCatalogs";
import { optionValueLabel, parseCheckboxValue } from "@/models/attribute/attributeValue";
import { isMaskedValue, objectValueSummary } from "@/models/attribute/objectValueSummary";
import { FieldMeta } from "@/components/modules/organization/components/PeopleTopbar";
import type { PersonRefDTO, RefDTO, UsersSearchItemDTO } from "@/models/user/fields";
import { AccountStatusBadge, TwoStepBadge, UserStatusBadge } from "@/components/ui/StatusBadge";
import { sortKeyForColumn } from "@/components/modules/organization/components/PeopleTable/peopleSort";
import { columnWidthClass, columnWidthPx } from "@/components/modules/organization/components/PeopleTable/peopleColumns";
import { DataTable, stickyColumn } from "@/components/ui/DataTable";
import { ListEmptyState } from "@/components/feedback/ListEmptyState";

/** The Name column — both names in one (there is no Last name column). */
const NAME_COLUMN = "sys:first_name";

type SortDir = "asc" | "desc";
type SortState = { fieldId: string; dir: SortDir } | null;

// One search result. Aliased rather than redeclared: the local copy had drifted from the DTO
// (nullability of the name fields), which is what forced the `as any` at the call site.
type Row = UsersSearchItemDTO;


type ColumnItem = {
  id: string;
  label: string;
  checked: boolean;
  group?: "system" | "other";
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
  visibleColumns: ColumnItem[];
  /** The search box's text and whether a filter is on — they decide which empty screen an empty page is. */
  query?: string;
  filtered?: boolean;
  /** Takes every filter off — the filtered empty screen's "Clear all". */
  onClearFilters?: () => void;
};

// Was `toISOString().slice(0,10)`, which converts to UTC and therefore showed Created/Updated as a
// different day to different readers.
// The short style, the month as a word and the order by the company's country, no year in the current one — "23 Jul
// 2021", "19 Nov" (the designers' round 2, PE3).
const formatDate = (iso: string | null | undefined, formatDisplayDate: (value: string) => string) => (iso ? formatDisplayDate(iso) : "");

export default function PeopleTable({
  data = [],
  isLoading = false,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  sort = { fieldId: "first_name", dir: "asc" },
  onSortChange,
  selectedIds = new Set(),
  onToggleOne,
  onToggleAllOnPage,
  query,
  filtered,
  onClearFilters,
  fieldsMeta,
  visibleColumns,
}: PeopleTableProps) {
  const active = sort;

  const t = useTranslations("organization");
  const formatDisplayDate = useShortDates().date;
  const locale = useDisplayLocale();
  const displayLanguage = useDisplayLanguage();
  const tCommon = useTranslations("common");
  const metaById = useMemo(() => {
    const map = new Map<string, FieldMeta>();
    for (const f of fieldsMeta ?? []) map.set(f.id, f);
    return map;
  }, [fieldsMeta]);

  const pageIds = useMemo(() => data.map((r) => r.id), [data]);

  const allChecked = pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id));
  const someChecked = !allChecked && pageIds.some((id) => selectedIds.has(id));

  // Infinite scroll: load the next page when the sentinel nears the bottom of the scroll area.
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = scrollRef.current;
    const target = sentinelRef.current;
    if (!root || !target || !hasMore) return;
    const obs = new IntersectionObserver(
      (entries) => entries[0]?.isIntersecting && onLoadMore?.(),
      { root, rootMargin: "300px" },
    );
    obs.observe(target);
    return () => obs.disconnect();
  }, [hasMore, onLoadMore, data.length]);

  const toggleSort = (sortKey: string) => {
    if (!onSortChange) return;
    if (!active || active.fieldId !== sortKey) {
      onSortChange({ fieldId: sortKey, dir: "asc" });
      return;
    }
    if (active.dir === "asc") {
      onSortChange({ fieldId: sortKey, dir: "desc" });
      return;
    }
    onSortChange(null);
  };

  const renderCell = (row: Row, colId: string) => {
    // The name column carries both names; there is no separate Last name column any more.
    if (colId === NAME_COLUMN) {
      const name =
        [row.firstName, row.lastName].filter(Boolean).join(" ").trim() || row.email || "Unnamed";

      const chip = (
        <UserChip
          id={row.id}
          name={name}
          avatarUrl={row.avatarUrl}
          firstName={row.firstName}
          lastName={row.lastName}
        />
      );
      // A person the company's example made, or added in a demo: deleted when it goes live (DEMO_PLAN.md 4.3).
      if (!row.isSample) return chip;
      // The chip is always whole, 8 after the name; the name in front of it gives way with … and its full self in a
      // tooltip (the designers' fix PE1). The cell keeps its own right padding.
      return (
        <div className="flex min-w-0 items-center gap-2">
          <UserChip
            id={row.id}
            name={name}
            avatarUrl={row.avatarUrl}
            firstName={row.firstName}
            lastName={row.lastName}
            className="min-w-0"
          />
          <SampleBadge className="flex-none" />
        </div>
      );
    }

    const sysKey = sysKeyFromId(colId);

    if (sysKey) {
      switch (sysKey) {
        case "email":
          return <span>{row.email}</span>;
        case "status":
          // Two axes, side by side: employment first, then the account, and the second one only
          // when it has something to say. Without it "Not Started" covered a person starting on
          // Monday, a person who has not accepted their invitation, and a draft nobody has begun.
          return (
            <div className="flex flex-wrap items-center gap-1">
              <UserStatusBadge status={row.status}/>
              <AccountStatusBadge accountStatus={row.accountStatus}/>
            </div>
          );
        case "created_at":
          return <span className="text-tertiary">{formatDate(row.createdAt, formatDisplayDate)}</span>;
        case "updated_at":
          return <span className="text-tertiary">{formatDate(row.updatedAt, formatDisplayDate)}</span>;
        case "last_name":
          return <span>{row.lastName}</span>;
        case "first_name":
          return <span>{row.firstName}</span>;
        case "hire_date":
          return <span className="text-tertiary">{formatDate(row.hireDate, formatDisplayDate)}</span>;
        case "employment_type":
          return <span>{row.employmentType}</span>;
        case "probation_end":
          return <span className="text-tertiary">{formatDate(row.probationEnd, formatDisplayDate)}</span>;
        case "termination_date":
          return <span className="text-tertiary">{formatDate(row.terminationDate, formatDisplayDate)}</span>;
        case "date_of_birth":
          return <span className="text-tertiary">{formatDate(row.dateOfBirth, formatDisplayDate)}</span>;

        // ── References to other entities ────────────────────────────────────────────────
        case "job":
          return <span>{row.jobName}</span>;
        // Derived from the position the person holds — there is no grade on a person.
        // The column id is `sys:level`; "job_level" alone never matched, so the cell was always empty.
        case "level":
        case "job_level":
          return <RefValue value={row.level} />;
        case "department":
          return <RefValue value={row.department} />;
        case "office":
          return <RefValue value={row.office} />;
        case "legal_entity":
          return <RefValue value={row.legalEntity} />;
        case "team":
          return <RefList values={row.teams} />;
        case "role":
          return <RefList values={row.roles} />;
        case "calendar":
          return (
            <RefList
              values={row.calendars?.map((c) => ({ id: c.id, name: c.name }))}
            />
          );
        case "policy":
          return <RefList values={row.policies} />;
        // Computed (TwoStepSql), read-only: a factor in use, and whether the requirement covers the person.
        case "two_step":
          return <TwoStepBadge state={row.twoStep} size="sm" />;
        case "manager":
          return <PersonValue value={row.manager} />;

        default:
          return null;
      }
    }

    const val = row.custom?.[colId];
    const meta = metaById.get(colId);
    if (!meta) return null;

    // A sensitive value the reader may not see arrives as the mask. It is drawn as absent-but-present,
    // muted and labelled, rather than as text that looks like somebody typed dots.
    if (isMaskedValue(val) || (meta.type === "SELECT" && isMaskedValue(optionValueLabel(val)))) {
      return (
        <span className="text-tertiary" title={t("table.maskedValue")}>
          {typeof val === "string" ? val : optionValueLabel(val)}
        </span>
      );
    }

    switch (meta.type) {
      // A PERSON attribute stores a user id and the backend resolves it to {id, name, avatarUrl};
      // it is a person like any other, so it gets the same chip as the Name and Manager columns.
      case "PERSON":
        return <PersonValue value={asPersonRef(val)} raw={val} />;

      case "TEXT":
      case "EMAIL":
      case "URL":
        return <span>{valueToString(val)}</span>;

      // Stored as the English name; read in the reader's language when it is one (WALK_QUESTIONS § 27 (b)).
      case "COUNTRY":
      case "LANGUAGE":
        return <span>{catalogLabel(meta.type as AttributeType, valueToString(val) ?? "", displayLanguage)}</span>;

      // An option is a pair: the id it is matched by, and the text it is read by.
      case "SELECT":
        return <span>{optionValueLabel(val)}</span>;

      case "CHECKBOX":
        return <Checkbox checked={parseCheckboxValue(val)} disabled aria-label="checked" />;

      case "NUMBER": {
        const n = typeof val === "number" ? val : Number(val);
        return Number.isNaN(n) ? null : <span>{Intl.NumberFormat(locale).format(n)}</span>;
      }

      case "DATE": {
        const s = typeof val === "string" ? val : null;
        return <span className="text-tertiary">{formatDate(s, formatDisplayDate)}</span>;
      }

      case "MULTI_SELECT": {
        const arr = Array.isArray(val)
          ? val.map((v) => optionValueLabel(v)).filter((s): s is string => s != null)
          : [];
        if (!arr.length) return null;
        return (
          <span className="text-tertiary">{arr.join(", ")}</span>
        );
      }

      // Stored as a list of records; the cell used to print it as JSON.
      case "MONEY":
      case "ADDRESS":
      case "OBJECT": {
        const summary = objectValueSummary(tCommon, meta.type, val, undefined, locale);
        return summary ? <span title={summary}>{summary}</span> : null;
      }

      default:
        return <span>{valueToString(val)}</span>;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-0 flex-1 overflow-hidden bg-page">
        <PeopleTableSkeleton columns={visibleColumns} />
      </div>
    );
  }

  // QA23: Name never under 240; when the columns need more than the window, the table scrolls sideways with the checkbox
  // and Name held still — Name only while it is the first column, which is where it belongs.
  const nameFirst = visibleColumns[0]?.id === NAME_COLUMN;
  const widths = visibleColumns.map((column) => columnWidthPx(column.id));
  const stickyName = (id: string) => (nameFirst && id === NAME_COLUMN ? stickyColumn("name") : {});

  return (
    <DataTable
      scroll="both"
      scrollRef={scrollRef}
      frameClassName="min-h-0 flex-1 bg-page"
      checkboxWidth={48}
      fixedWidths={widths.filter((w): w is number => w !== undefined)}
      flexibleColumns={widths.filter((w) => w === undefined).length}
      after={
        <>
          {/* Infinite-scroll sentinel + loading indicator */}
          <div ref={sentinelRef} />
          {isLoadingMore ? (
            <div className="py-3 text-center text-body text-tertiary">{t("table.loadingMore")}</div>
          ) : null}
        </>
      }
    >
        <TableHeader className="sticky top-0 z-10 bg-page [&_tr]:border-divider">
          <TableRow>
            <TableHead className="w-12" {...stickyColumn("check")}>
              <Checkbox
                checked={allChecked ? true : someChecked ? "indeterminate" : false}
                onCheckedChange={(checked) => onToggleAllOnPage?.(pageIds, checked === true)}
                aria-label={t("table.selectAll")}
                disabled={pageIds.length === 0}
              />
            </TableHead>

            {visibleColumns.map((column) => {
              // A system column sorts by its bare key, a custom attribute by `attr:<id>` — and only
              // where the backend marks the field `sortable`.
              const sortKey = sortKeyForColumn(column.id, metaById.get(column.id));
              const isSortable = !!sortKey;
              const isActive = !!active && !!sortKey && active.fieldId === sortKey;

              return (
                <TableHead
                  key={column.id}
                  {...stickyName(column.id)}
                  onClick={() => sortKey && toggleSort(sortKey)}
                  title={isSortable ? column.label : undefined}
                  className={cn("truncate", columnWidthClass(column.id), isSortable && "cursor-pointer select-none")}
                >
                  <span className="inline-flex max-w-full items-center gap-1 align-middle text-primary">
                    <span className="truncate">{column.label}</span>
                    {isActive ? (
                      <span className="shrink-0 text-tertiary" aria-hidden>
                        {active.dir === "asc" ? "↑" : "↓"}
                      </span>
                    ) : null}
                  </span>
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>

        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={visibleColumns.length + 1}>
                <PeopleEmptyState query={query} filtered={filtered} onClearFilters={onClearFilters} />
              </TableCell>
            </TableRow>
          ) : null}

          {data.map((row) => {
            const checked = selectedIds.has(row.id);
            return (
              <TableRow
                key={row.id}
                data-state={checked ? "selected" : undefined}
                className="border-divider hover:bg-subtle [&_td]:py-2"
              >
                <TableCell className="w-12" {...stickyColumn("check")}>
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(v) => onToggleOne?.(row.id, v === true)}
                    aria-label={t("table.selectRow")}
                  />
                </TableCell>

                {visibleColumns.map((column) => (
                  <TableCell key={column.id} className="truncate" {...stickyName(column.id)}>
                    {renderCell(row, column.id)}
                  </TableCell>
                ))}
              </TableRow>
            );
          })}
        </TableBody>
    </DataTable>
  );
}


/** Nobody yet, the search missed, or a filter left nobody — the shared ladder decides which. */
const PeopleEmptyState: React.FC<{
  query?: string;
  filtered?: boolean;
  onClearFilters?: () => void;
}> = ({ query, filtered, onClearFilters }) => {
  const t = useTranslations("organization");
  return (
    <ListEmptyState
      query={query}
      filtered={filtered}
      noMatchTitle={t("table.empty.noMatch")}
      onClearFilters={onClearFilters}
      scene="people"
      title={t("table.empty.title")}
      description={t("table.empty.description")}
    />
  );
};

function sysKeyFromId(id: string): string | null {
  if (!id.startsWith("sys:")) return null;
  return id.slice(4) || null;
}


/**
 * A person in a cell: chip with avatar and a link to the profile, like the Name column.
 *
 * `raw` is the fallback for a value the backend could not resolve — a deleted user, or free text
 * typed before the attribute validated its input. Showing it beats showing a dash: at least the
 * person editing can see what is in there.
 */
const PersonValue: React.FC<{ value?: PersonRefDTO | null; raw?: unknown }> = ({ value, raw }) => {
  if (value) {
    return <UserChip id={value.id} name={value.name} avatarUrl={value.avatarUrl} />;
  }

  const fallback = raw == null ? null : valueToString(raw);
  return <span className={fallback ? "text-tertiary" : ""}>{fallback}</span>;
};

/** The resolved shape the backend sends for a PERSON attribute, or null if it is still raw. */
function asPersonRef(value: unknown): PersonRefDTO | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;

  const candidate = value as { id?: unknown; name?: unknown; avatarUrl?: unknown };
  if (typeof candidate.id !== "string" || typeof candidate.name !== "string") return null;

  return {
    id: candidate.id,
    name: candidate.name,
    avatarUrl: typeof candidate.avatarUrl === "string" ? candidate.avatarUrl : null,
  };
}

/** A single-valued reference (office, department, legal entity). */
const RefValue: React.FC<{ value?: RefDTO | null }> = ({ value }) =>
  value ? <span>{value.name}</span> : null;

/** A multi-valued reference (teams, roles, calendars) — chips, so a long list stays scannable. */
const RefList: React.FC<{ values?: RefDTO[] }> = ({ values }) => {
  if (!values?.length) return null;

  return (
    <div className="flex flex-wrap gap-1">
      {values.map((v) => (
        <Badge key={v.id} variant="neutral" className="font-normal">
          {v.name}
        </Badge>
      ))}
    </div>
  );
};

function valueToString(v: unknown): string | null {
  if (v == null) return null;
  if (Array.isArray(v)) return v.map(String).join(", ");
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}
