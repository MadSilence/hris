"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon, Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { NoResults } from "@/components/feedback/EmptyState";
import { ListMotion } from "@/components/ui/ListMotion";
import { cn } from "@/lib/cn";
import { SettingsSheet } from "./SettingsSheet";

/** `width`: a share of the row, as a grid track. */
export type SettingsColumn = { label: string; width: string; center?: boolean };

const Tracks = React.createContext("");
/** A cell of a nested table is a `gridcell`: rows with a level belong in a treegrid. */
const CellRole = React.createContext<"cell" | "gridcell">("cell");

/** A list in the settings sheet: its search, its column names and its rows. */
export const SettingsList: React.FC<{
  find: string;
  query: string;
  onQuery: (query: string) => void;
  /** At the end of the search row — the archived switch. */
  tools?: React.ReactNode;
  columns: SettingsColumn[];
  /** In place of the search row: what the list is being used for right now. */
  bar?: React.ReactNode;
  /** Nothing matches the search: said in place of the rows. */
  nothingFound?: boolean;
  /** Said instead of "Nothing called …". */
  nothingTitle?: string;
  /** What to try next, under "Nothing called …". */
  nothingHint?: string;
  /** Nothing to list yet: the columns stay and this stands under them. */
  empty?: React.ReactNode;
  loading?: boolean;
  /** Another view of the same list, shown in place of its search and rows. */
  instead?: React.ReactNode;
  /** The list's own width; a list beside a page's other tabs keeps the sheet's. */
  wide?: boolean;
  className?: string;
  /** The table scrolls sideways under this width; many columns need more than the usual. */
  minWidth?: number;
  /** Its rows hold others and unfold. */
  nested?: boolean;
  /** The last column, when it holds more than an arrow. */
  endWidth?: string;
  /** What else than the search and the columns decides which rows are drawn, such as what is unfolded. */
  view?: string;
  after?: React.ReactNode;
  children: React.ReactNode;
}> = ({ find, query, onQuery, tools, bar, columns, nothingFound, nothingTitle, nothingHint, empty, loading, instead, wide = true, className, minWidth, nested, endWidth, view, after, children }) => {
  const t = useTranslations("common");
  return (
    <SettingsSheet className={cn("overflow-hidden", wide && "max-w-[1100px]", className)}>
      {bar ?? <div className="flex h-16 items-center gap-4 px-[34px]">
        <Icon icon={Search01Icon} size="md" className="shrink-0 text-tertiary" />
        <input
          disabled={Boolean(instead)}
          type="text"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder={find}
          aria-label={find}
          className="min-w-0 flex-1 bg-transparent text-settings-search text-primary outline-none placeholder:text-tertiary"
        />
        {tools}
        {query && (
          <Button type="button" variant="secondary" size="icon" aria-label={t("actions.clear")} onClick={() => onQuery("")}>
            <Icon icon={Cancel01Icon} size="sm" />
          </Button>
        )}
      </div>}
      {instead ? (
        <div className="border-t border-divider px-[34px] py-6">{instead}</div>
      ) : nothingFound && !loading ? (
        <div className="border-t border-divider py-12">
          <NoResults title={nothingTitle ?? t("emptyState.nothingCalled", { query: query.trim() })} hint={nothingHint} />
        </div>
      ) : (
        <>
          <SettingsTable label={find} columns={columns} loading={loading} minWidth={minWidth} nested={nested} endWidth={endWidth} view={`${query} ${view ?? ""}`}>{empty ? null : children}</SettingsTable>
          {empty}
          {after}
        </>
      )}
    </SettingsSheet>
  );
};

/** The column names and the rows under them. */
export const SettingsTable: React.FC<{
  label: string;
  columns: SettingsColumn[];
  loading?: boolean;
  minWidth?: number;
  /** Its rows hold others and unfold. */
  nested?: boolean;
  endWidth?: string;
  /** What decides which rows are drawn: a row moves in or out only while it stays the same. */
  view?: string;
  children: React.ReactNode;
}> = ({ label, columns, loading, minWidth, nested, endWidth = "32px", view, children }) => {
  const rows = React.useRef<HTMLDivElement>(null);
  return (
  <Tracks.Provider value={`${columns.map((column) => column.width).join(" ")} ${endWidth}`}>
    <CellRole.Provider value={nested ? "gridcell" : "cell"}>
    <div role={nested ? "treegrid" : "table"} aria-label={label} aria-busy={loading || undefined} className="overflow-x-auto">
      <div role="rowgroup" style={{ minWidth }}>
        <SettingsRow header>
          {columns.map((column) => (
            <span role="columnheader" key={column.label} className={cn("truncate", column.center && "text-center")}>{column.label}</span>
          ))}
        </SettingsRow>
      </div>
      <div ref={rows} role="rowgroup" className="relative" style={{ minWidth }}>
        <ListMotion list={rows} view={`${loading ? "loading" : columns.map((column) => column.label).join()} ${view ?? ""}`} />
        {loading
          ? [0, 1, 2].map((row) => (
              <SettingsRow key={row}>
                {columns.map((column) => (
                  <SettingsCell key={column.label}>
                    <span className="shimmer block h-[18px] w-3/5 rounded-control bg-mist" />
                  </SettingsCell>
                ))}
              </SettingsRow>
            ))
          : children}
      </div>
    </div>
    </CellRole.Provider>
  </Tracks.Provider>
  );
};

/** The grid the rows of this table share, for a row that draws itself. */
export const useSettingsTracks = () => React.useContext(Tracks);

/** The role of its cells, for the same row. */
export const useSettingsCellRole = () => React.useContext(CellRole);

/** One row. With `href` the whole of it opens the page its `title` names. */
export const SettingsRow: React.FC<{
  header?: boolean;
  /** Its id in the list, where there is no page to know it by. */
  row?: string;
  href?: string;
  title?: string;
  /** Right after the title: the headquarters' house, a status. */
  mark?: React.ReactNode;
  /** Under the title: what it is for. */
  about?: string;
  /** Opens in place, where there is no page to go to. */
  onOpen?: () => void;
  /** A button of its own, laid over the row, opens it: the row holds a link too. */
  opens?: boolean;
  /** In the last, narrow column in place of the arrow. */
  end?: React.ReactNode;
  children?: React.ReactNode;
}> = ({ header, row, href, title, mark, about, onOpen, opens, end, children }) => {
  const tracks = React.useContext(Tracks);
  const cell = React.useContext(CellRole);
  return (
  <div
    role="row"
    data-row={row ?? href}
    style={{ gridTemplateColumns: tracks }}
    className={cn(
      "relative grid min-w-[640px] items-center gap-x-4 border-t border-divider px-[34px]",
      header ? "h-11 text-hint font-medium text-tertiary" : "min-h-[60px] text-body text-primary",
      (href || onOpen || opens) && "hover:bg-accent-subtle",
      about && "min-h-[76px] py-3.5",
    )}
  >
    {href && (
      <span role={cell} className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
        <Link
          href={href}
          title={title}
          className="truncate text-record font-semibold text-primary no-underline outline-none after:absolute after:inset-0 focus-visible:after:shadow-focus"
        >
          {title}
        </Link>
        {mark}
        {about && <span className="w-full truncate text-label font-normal text-tertiary">{about}</span>}
      </span>
    )}
    {onOpen && (
      <span role={cell} className="min-w-0">
        <button type="button" onClick={onOpen} className="block w-full min-w-0 text-left outline-none after:absolute after:inset-0 focus-visible:after:shadow-focus">
          {title}
          {mark}
        </button>
      </span>
    )}
    {children}
    {!header && (
      <span role={cell} className="relative flex justify-end">
        {end ?? ((href || onOpen || opens) && <Icon icon={ArrowRight01Icon} size="sm" className="text-tertiary" />)}
      </span>
    )}
  </div>
  );
};

/** A cell after the title. */
export const SettingsCell: React.FC<{ quiet?: boolean; children?: React.ReactNode }> = ({ quiet, children }) => (
  <span role={React.useContext(CellRole)} className={cn("min-w-0 truncate", quiet && "text-secondary")}>{children}</span>
);
