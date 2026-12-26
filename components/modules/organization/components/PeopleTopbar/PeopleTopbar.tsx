"use client";

import { FilterChip } from "@/components/ui/FilterChip";
import * as React from "react";
import { useTranslations } from "next-intl";
import { LayoutThreeColumnIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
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

/** Below this width — the AI panel open beside a 1440 window — Columns and Hide samples fold into icon buttons. */
const FOLD_BELOW_PX = 960;

/** True while the toolbar is too narrow for every control's words; false where the browser cannot measure. */
const useFolded = (ref: React.RefObject<HTMLDivElement | null>) => {
  const [folded, setFolded] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setFolded(el.clientWidth < FOLD_BELOW_PX));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return folded;
};

/** An icon-only control keeps its words as its name and in a tooltip. */
const Folded: React.FC<{ folded: boolean; label: string; children: React.ReactElement }> = ({ folded, label, children }) =>
  folded ? (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  ) : (
    children
  );

export type FieldMeta = Pick<FieldDTO, "id" | "key" | "label" | "type" | "isSystem" | "options" | "sortable" | "decScale">;

const PINNED_COLUMN_ID = "sys:first_name";

/**
 * How many applied filter chips People's toolbar shows before "+N more": three beside the 260 search and Filter;
 * a picked Group pill takes one of them.
 */
export const PEOPLE_CHIP_ROOM = 3;

type PeopleTopbarProps = {
  query: string;
  onQueryChangeAction: (v: string) => void;
  columns: ColumnItem[];
  onColumnsChangeAction: (next: ColumnItem[]) => void;
  /** Off for a reader who keeps no views here: the columns are the company's. */
  canChooseColumns?: boolean;
  filters: FilterDTO[];
  onFiltersChangeAction: (next: FilterDTO[]) => void;
  fields: FieldDTO[];
  /** Null is a flat list (off by default). */
  grouping: PeopleGrouping | null;
  /** What this reader may group by — a company-wide read on the field. */
  groupingOptions: PeopleGrouping[];
  /** While the fields load the Group button already stands, as on the loaded page. */
  groupingLoading?: boolean;
  onGroupingChangeAction: (next: PeopleGrouping | null) => void;
  /**
   * The Drafts segment. Omitted entirely for a reader who cannot reach drafts — the count comes back
   * as zero for them, and a zero count draws nothing.
   */
  drafts?: { count: number | undefined; showing: boolean; onChange: (showDrafts: boolean) => void };
  /** A demo's *Hide samples*. Omitted outside a demo. */
  samples?: { hiding: boolean; onChange: (hide: boolean) => void };
  /** *Show inactive*, while the table is filtered by a skill: the list opens on those who still work here. */
  inactive?: { showing: boolean; onChange: (show: boolean) => void };
};

/**
 * People's toolbar: the search · Filter with its count and the applied chips, "+N more", Clear all; on the right Group
 * · Drafts · Columns · in a demo company Hide samples. Export, Import and Add person live in the title row. It stays one
 * line at every width: narrow, the search gives up some room and Columns and Hide samples become icons; past that the
 * row scrolls sideways.
 */
export default function PeopleTopbar({
  query,
  onQueryChangeAction,
  columns,
  onColumnsChangeAction,
  canChooseColumns = true,
  filters,
  onFiltersChangeAction,
  fields,
  grouping,
  groupingOptions,
  groupingLoading = false,
  onGroupingChangeAction,
  drafts,
  samples,
  inactive,
}: PeopleTopbarProps) {
  const tDemo = useTranslations("demo.sample");
  const t = useTranslations("organization");
  const row = React.useRef<HTMLDivElement>(null);
  const folded = useFolded(row);

  return (
    <div ref={row} className="-m-1 flex flex-none flex-nowrap items-center gap-2 overflow-x-auto p-1">
      <SearchBox searchIn="peopleSection" size="md" fullWidth className="w-[260px] min-w-[160px] shrink" value={query} onChange={onQueryChangeAction} />

      <FilterPopover
        fields={fields}
        value={filters}
        onChange={onFiltersChangeAction}
        chipsShown={filterChipsShown(PEOPLE_CHIP_ROOM, { grouped: grouping !== null })}
      />

      <span className="min-w-0 flex-1" />

      {groupingLoading || groupingOptions.length > 0 || grouping !== null ? (
        <GroupControl grouping={grouping} options={groupingOptions} onChange={onGroupingChangeAction} />
      ) : null}

      {inactive ? (
        <FilterChip selected={inactive.showing} onClick={() => inactive.onChange(!inactive.showing)} className="shrink-0">
          {t("topbar.showInactive")}
        </FilterChip>
      ) : null}

      {drafts ? <DraftsToggle count={drafts.count} showingDrafts={drafts.showing} onChange={drafts.onChange} /> : null}

      {canChooseColumns ? (
        <Popover>
          <Folded folded={folded} label={t("topbar.columns")}>
            <PopoverTrigger asChild>
              <Button type="button" variant="ghost" size={folded ? "icon" : "md"} className="text-secondary">
                <Icon icon={LayoutThreeColumnIcon} size="sm" />
                <span className={folded ? "sr-only" : undefined}>{t("topbar.columns")}</span>
              </Button>
            </PopoverTrigger>
          </Folded>
          <PopoverContent align="end" className="w-60 p-1">
            <ColumnsManager columns={columns} onChange={onColumnsChangeAction} pinnedId={PINNED_COLUMN_ID} />
          </PopoverContent>
        </Popover>
      ) : null}

      {samples ? (
        <Folded folded={folded} label={tDemo("hide")}>
          <FilterChip selected={samples.hiding} tone="accent" onClick={() => samples.onChange(!samples.hiding)} className="shrink-0">
            {folded && <Icon icon={ViewOffIcon} size="sm" />}
            <span className={folded ? "sr-only" : undefined}>{tDemo("hide")}</span>
          </FilterChip>
        </Folded>
      ) : null}
    </div>
  );
}
