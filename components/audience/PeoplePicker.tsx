"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/desact/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Badge } from "@/components/desact/badge";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { FilterPopover } from "@/components/audience/FilterPopover";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import { rolesOf, type Segment, type UserRefDTO } from "@/models/segment/Segment";
import { SearchBox } from "@/components/ui/SearchBox";
import { cn } from "@/lib/cn";
import type { Messages } from "@/i18n/messages";
import { Illustration } from "@/components/illustrations";
import { displayName, initialsOf } from "@/models/user/personName";

/** A column's title, from `access` → `audience.peoplePicker.columns`. */
export type PeopleColumnHeaderKey = keyof Messages["access"]["audience"]["peoplePicker"]["columns"];

export type PeopleColumn = {
  key: string;
  headerKey: PeopleColumnHeaderKey;
  include?: string;
  render: (user: UserRefDTO) => React.ReactNode;
};

export const rolesColumn: PeopleColumn = {
  key: "roles",
  headerKey: "roles",
  include: "roles",
  render: (u) => {
    const roles = rolesOf(u);
    if (!roles.length) return null;
    return (
      <div className="flex flex-wrap gap-1">
        {roles.map((r) => (
          <Badge key={r.id} variant="neutral" className="font-normal">
            {r.name}
          </Badge>
        ))}
      </div>
    );
  },
};

type OrgRef = { id: string; name: string };
const orgRefOf = (u: UserRefDTO, key: string): OrgRef | null =>
  (u.extras?.[key] as OrgRef | undefined) ?? null;

const orgRefColumn = (key: string, headerKey: PeopleColumnHeaderKey): PeopleColumn => ({
  key,
  headerKey,
  include: key,
  render: (u) => {
    const ref = orgRefOf(u, key);
    return ref ? (
      <Badge variant="neutral" className="font-normal">
        {ref.name}
      </Badge>
    ) : (
      null
    );
  },
});

export const officeColumn: PeopleColumn = orgRefColumn("office", "office");
export const legalEntityColumn: PeopleColumn = orgRefColumn("legalEntity", "legalEntity");
export const departmentColumn: PeopleColumn = orgRefColumn("department", "department");

const orgRefsOf = (u: UserRefDTO, key: string): OrgRef[] =>
  (u.extras?.[key] as OrgRef[] | undefined) ?? [];

export const teamColumn: PeopleColumn = {
  key: "team",
  headerKey: "team",
  include: "team",
  render: (u) => {
    const teams = orgRefsOf(u, "team");
    if (!teams.length) return null;
    return (
      <div className="flex flex-wrap gap-1">
        {teams.map((t) => (
          <Badge key={t.id} variant="neutral" className="font-normal">
            {t.name}
          </Badge>
        ))}
      </div>
    );
  },
};

export type PeoplePickerProps = {
  fields: FieldDTO[] | undefined;
  isLoadingFields?: boolean;
  filters: FilterDTO[];
  onFiltersChange: (next: FilterDTO[]) => void;
  /** Whether a given row is selected (lets the parent model manual sets or all-minus-excluded). */
  isSelected: (user: UserRefDTO) => boolean;
  onToggle: (user: UserRefDTO) => void;
  /** Header checkbox = "select everyone who matches" (across all pages, not just the loaded one). */
  allMatchingSelected?: boolean;
  onToggleAllMatching?: (checked: boolean) => void;
  onMetaChange?: (meta: { total: number }) => void;
  /** Trailing columns after the fixed User column. Defaults to the roles column. */
  columns?: PeopleColumn[];
  /** Hidden filters merged into the resolve segment (e.g. exclude already-assigned people). Not shown in the builder. */
  extraFilters?: FilterDTO[];
  /** Must match what the caller will send on apply, or the preview count lies. */
  includeInactive?: boolean;
  onIncludeInactiveChange?: (next: boolean) => void;
  /**
   * Why a person cannot be picked, or null when they can ("Already assigned"). For a target with no person field
   * to exclude by (`extraFilters`); the row stays, greyed.
   */
  unavailableReason?: (user: UserRefDTO) => string | null;
};

function fullName(u: UserRefDTO) {
  return displayName(u) || u.email || "—";
}

export const PeoplePicker: React.FC<PeoplePickerProps> = ({
  fields,
  isLoadingFields,
  filters,
  onFiltersChange,
  isSelected,
  onToggle,
  allMatchingSelected,
  onToggleAllMatching,
  onMetaChange,
  columns = [rolesColumn],
  extraFilters,
  includeInactive = false,
  onIncludeInactiveChange,
  unavailableReason,
}) => {
  const t = useTranslations("access");
  const tCommon = useTranslations("common");
  const [query, setQuery] = React.useState("");
  const q = useDebouncedValue(query.trim(), 300);

  const include = React.useMemo(
    () => columns.map((c) => c.include).filter((k): k is string => Boolean(k)),
    [columns],
  );
  const colCount = 2 + columns.length;

  // The switch widens the search both ways: people who have left and people who have not arrived yet
  // (a picker is where an account is set up before the first day).
  const segment: Segment = React.useMemo(
    () => ({
      filters: [...filters, ...(extraFilters ?? [])],
      excludeUserIds: [],
      includeInactive,
      drafts: includeInactive ? "INCLUDE" : "EXCLUDE",
    }),
    [filters, extraFilters, includeInactive],
  );
  const resolve = useSegmentResolve(segment, true, q, include);
  const matched = resolve.items;
  const total = resolve.total;
  // "Everyone who matches" means the filters: a rule cannot hold a search, so with one typed the box is not offered
  // and the count of matching people stays the filters'.
  const searching = query.trim() !== "" || q !== "";

  React.useEffect(() => {
    if (!searching) onMetaChange?.({ total });
  }, [searching, total, onMetaChange]);

  const filterCount = filters.length;

  return (
    <div className="flex flex-col gap-3 p-1">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <FilterPopover
            fields={fields}
            isLoadingFields={isLoadingFields}
            value={filters}
            onChange={onFiltersChange}
            showChips={false}
            includeInactive={includeInactive}
            onIncludeInactiveChange={onIncludeInactiveChange}
          />

          {filterCount > 0 && (
            <Button type="button"
              variant="ghost"
              size="icon" className="text-danger-text hover:text-status-declined-text"
              aria-label={t("audience.peoplePicker.clearFilters")}
              onClick={() => onFiltersChange([])}
            >
              <Icon icon={Delete02Icon} size="sm" />
            </Button>
          )}
        </div>

        <SearchBox searchIn="people" value={query} onChange={setQuery}/>
      </div>

      {/* Fixed height so the modal keeps a constant size */}
      <div className="h-[380px] overflow-y-auto">
        {resolve.isLoading || matched.length > 0 ? (
          <table className="w-full caption-bottom text-body">
            <TableHeader className="sticky top-0 z-10 bg-card [&_tr]:border-divider">
              <TableRow>
                <TableHead className="w-10">
                  {!searching && (
                    <Checkbox
                      checked={Boolean(allMatchingSelected)}
                      onCheckedChange={(v) => onToggleAllMatching?.(Boolean(v))}
                      aria-label={t("audience.peoplePicker.selectAllMatching")}
                      title={t("audience.peoplePicker.selectAllMatching")}
                      disabled={!onToggleAllMatching || total === 0}
                    />
                  )}
                </TableHead>
                <TableHead>{t("audience.peoplePicker.user")}</TableHead>
                {columns.map((c) => (
                  <TableHead key={c.key}>{t(`audience.peoplePicker.columns.${c.headerKey}`)}</TableHead>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody>
              {resolve.isLoading && matched.length === 0 && (
                <TableRow>
                  <TableCell colSpan={colCount} className="py-6 text-center text-body text-tertiary">
                    {tCommon("states.loading")}
                  </TableCell>
                </TableRow>
              )}

              {matched.map((u) => {
                const unavailable = unavailableReason?.(u) ?? null;
                return (
                <TableRow
                  key={u.id}
                  className={cn("border-divider [&_td]:py-2", unavailable ? "text-tertiary" : "cursor-pointer hover:bg-subtle")}
                  onClick={unavailable ? undefined : () => onToggle(u)}
                >
                  <TableCell className="py-2" onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={!unavailable && isSelected(u)}
                      disabled={Boolean(unavailable)}
                      onCheckedChange={() => onToggle(u)}
                      aria-label={
                        unavailable
                          ? t("audience.peoplePicker.unavailable", { name: fullName(u), reason: unavailable })
                          : undefined
                      }
                    />
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Avatar className="h-7 w-7 shrink-0">
                        {u.avatarUrl ? <AvatarImage src={u.avatarUrl} alt={fullName(u)} /> : null}
                        <AvatarFallback name={displayName(u) || u.email}>{initialsOf(displayName(u) || u.email)}</AvatarFallback>
                      </Avatar>
                      <span className="min-w-0">
                        <span className="block truncate text-body font-medium">{fullName(u)}</span>
                        <span className="block truncate text-hint text-tertiary">
                          {unavailable ? `${u.email ?? ""}${u.email ? " · " : ""}${unavailable}` : u.email}
                        </span>
                      </span>
                    </div>
                  </TableCell>

                  {columns.map((c) => (
                    <TableCell key={c.key}>{c.render(u)}</TableCell>
                  ))}
                </TableRow>
                );
              })}

              {resolve.hasNextPage && (
                <TableRow>
                  <TableCell colSpan={colCount} className="py-2 text-center">
                    <Button type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => resolve.fetchNextPage()}
                      disabled={resolve.isFetchingNextPage}
                    >
                      {resolve.isFetchingNextPage ? tCommon("states.loading") : t("audience.peoplePicker.loadMore")}
                    </Button>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </table>
        ) : (
          <EmptyState hasFilters={filterCount > 0 || q.length > 0} />
        )}
      </div>
    </div>
  );
};

const EmptyState: React.FC<{ hasFilters: boolean }> = ({ hasFilters }) => {
  const t = useTranslations("access");
  return (
  <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
    <Illustration scene={hasFilters ? "no-match-s" : "no-results-s"} size="s" />
    <p className="text-body font-medium">{t("audience.peoplePicker.empty.title")}</p>
    <p className="max-w-[280px] text-hint text-tertiary">
      {hasFilters ? t("audience.peoplePicker.empty.filtered") : t("audience.peoplePicker.empty.none")}
    </p>
  </div>
  );
};
