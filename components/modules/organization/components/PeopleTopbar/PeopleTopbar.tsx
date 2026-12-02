"use client";

import { FilterChip } from "@/components/ui/FilterChip";
import { useTranslations } from "next-intl";
import { LayoutThreeColumnIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { FilterPopover } from "@/components/audience/FilterPopover";
import { ColumnsManager } from "@/components/modules/organization/components/PeopleTopbar/components/ColumnsManager";
import type { ColumnItem } from "@/models/userTable";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import { SearchBox } from "@/components/ui/SearchBox";
import { DraftsToggle } from "@/components/ui/DraftsToggle";
import { GroupControl, filterChipsShown, type PeopleGrouping } from "@/components/ui/Grouping";

export type FieldMeta = Pick<FieldDTO, "id" | "key" | "label" | "type" | "isSystem" | "options" | "sortable">;

const PINNED_COLUMN_ID = "sys:first_name";

/**
 * How many applied filter chips People's toolbar shows before "+N more" (H15): three beside the 260 search and Filter;
 * a picked Group pill takes one of them.
 */
export const PEOPLE_CHIP_ROOM = 3;

type PeopleTopbarProps = {
  query: string;
  onQueryChangeAction: (v: string) => void;
  columns: ColumnItem[];
  onColumnsChangeAction: (next: ColumnItem[]) => void;
  filters: FilterDTO[];
  onFiltersChangeAction: (next: FilterDTO[]) => void;
  fields: FieldDTO[];
  /** Null is a flat list (off by default, PM3). */
  grouping: PeopleGrouping | null;
  /** What this reader may group by — a company-wide read on the field. */
  groupingOptions: PeopleGrouping[];
  onGroupingChangeAction: (next: PeopleGrouping | null) => void;
  /**
   * The Drafts segment. Omitted entirely for a reader who cannot reach drafts — the count comes back
   * as zero for them, and a zero count draws nothing.
   */
  drafts?: { count: number; showing: boolean; onChange: (showDrafts: boolean) => void };
  /** A demo's *Hide samples* (DEMO_PLAN.md 4.3). Omitted outside a demo. */
  samples?: { hiding: boolean; onChange: (hide: boolean) => void };
};

/**
 * People's toolbar (the package of 2026-12-01, P9–P13, H01, H14–H17): the calendar's `SearchBox` 260 × 36 · **Filter**
 * with its count and the applied chips, "+N more", Clear all … on the right **Group** · **Drafts 3** · **Columns**
 * (ghost; a 240 popover, Name locked) · in a demo company **Hide samples**, the same outlined chip as Drafts. Export,
 * Import and Add person live in the title row.
 */
export default function PeopleTopbar({
  query,
  onQueryChangeAction,
  columns,
  onColumnsChangeAction,
  filters,
  onFiltersChangeAction,
  fields,
  grouping,
  groupingOptions,
  onGroupingChangeAction,
  drafts,
  samples,
}: PeopleTopbarProps) {
  const tDemo = useTranslations("demo.sample");
  const t = useTranslations("organization");

  return (
    <div className="flex flex-none flex-wrap items-center gap-2">
      <SearchBox size="md" fullWidth className="w-[260px]" value={query} onChange={onQueryChangeAction} />

      <FilterPopover
        fields={fields}
        value={filters}
        onChange={onFiltersChangeAction}
        chipsShown={filterChipsShown(PEOPLE_CHIP_ROOM, { grouped: grouping !== null })}
      />

      <span className="flex-1" />

      {groupingOptions.length > 0 || grouping !== null ? (
        <GroupControl grouping={grouping} options={groupingOptions} onChange={onGroupingChangeAction} />
      ) : null}

      {drafts ? <DraftsToggle count={drafts.count} showingDrafts={drafts.showing} onChange={drafts.onChange} /> : null}

      <Popover>
        <PopoverTrigger asChild>
          <Button type="button" variant="ghost" className="text-secondary">
            <Icon icon={LayoutThreeColumnIcon} size="sm" />
            {t("topbar.columns")}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-60 p-1">
          <ColumnsManager columns={columns} onChange={onColumnsChangeAction} pinnedId={PINNED_COLUMN_ID} />
        </PopoverContent>
      </Popover>

      {samples ? (
        <FilterChip selected={samples.hiding} tone="accent" onClick={() => samples.onChange(!samples.hiding)}>
          {tDemo("hide")}
        </FilterChip>
      ) : null}
    </div>
  );
}
