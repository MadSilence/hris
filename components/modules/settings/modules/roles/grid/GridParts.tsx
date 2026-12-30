"use client";

import * as React from "react";
import { ArrowDown01Icon, ArrowUp01Icon, Cancel01Icon, InformationCircleIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { SettingsSheet } from "@/components/modules/settings/shared/SettingsSheet";
import { cn } from "@/lib/cn";

const Tracks = React.createContext("");

/** The sheet of a grid: its search with a switch beside it, the column heads, the rows. */
export const GridSheet: React.FC<{
  find: string;
  query: string;
  onQuery: (query: string) => void;
  tools?: React.ReactNode;
  /** Under the search row: why nothing here can be changed, or that the role is new. */
  note?: React.ReactNode;
  /** The note tells about a new role and forbids nothing. */
  noteIsHint?: boolean;
  tracks: string;
  minWidth: number;
  className?: string;
  head: React.ReactNode;
  /** In place of the heads and the rows. */
  instead?: React.ReactNode;
  foot?: React.ReactNode;
  children: React.ReactNode;
}> = ({ find, query, onQuery, tools, note, noteIsHint, tracks, minWidth, className, head, instead, foot, children }) => {
  const t = useTranslations("common");
  return (
    <SettingsSheet className={cn("overflow-hidden", className)}>
      <div className="flex min-h-16 flex-wrap items-center gap-x-3.5 gap-y-2 px-[34px] py-2">
        <Icon icon={Search01Icon} size="md" className="shrink-0 text-tertiary" />
        <input
          type="text"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder={find}
          aria-label={find}
          className="min-w-32 flex-1 bg-transparent text-record text-primary outline-none placeholder:text-tertiary"
        />
        {query && (
          <Button type="button" variant="ghost" size="icon-sm" aria-label={t("actions.clear")} onClick={() => onQuery("")}>
            <Icon icon={Cancel01Icon} size="sm" />
          </Button>
        )}
        {tools}
      </div>
      {note && (
        <div className={cn(
          "flex items-center gap-2.5 border-t border-divider px-[34px] text-body",
          noteIsHint ? "min-h-15 py-2 text-primary" : "bg-subtle py-3.5 text-secondary",
        )}>
          {noteIsHint && <Icon icon={InformationCircleIcon} size="sm" className="shrink-0" />}
          {note}
        </div>
      )}
      {instead || (
        <Tracks.Provider value={tracks}>
          <div role="table" aria-label={find} className="overflow-x-auto">
            <div style={{ minWidth }}>
              <Line className="min-h-20 border-t border-divider">
                <span role="columnheader"><span className="sr-only">{find}</span></span>
                {head}
              </Line>
              {children}
            </div>
          </div>
          {foot && <div className="flex min-h-[72px] items-center gap-2.5 border-t border-divider px-[34px] text-body text-secondary">{foot}</div>}
        </Tracks.Provider>
      )}
    </SettingsSheet>
  );
};

const Line: React.FC<React.ComponentProps<"div">> = ({ className, ...props }) => (
  <div
    role="row"
    {...props}
    style={{ gridTemplateColumns: React.useContext(Tracks) }}
    className={cn("grid items-center gap-x-[18px] pr-[41px] pl-[34px]", className)}
  />
);

export const GridHead: React.FC<{ icon?: IconSvgElement; label: string }> = ({ icon, label }) => (
  <span role="columnheader" className="flex flex-col items-center gap-1.5 text-center text-label leading-4 text-secondary">
    {icon && <Icon icon={icon} size="md" className="text-primary" />}
    {label}
  </span>
);

/** `aside`: what the row just changed offers, at its label's right end; the row stands out while it does. */
export const GridLine: React.FC<{ label: React.ReactNode; about?: string; first?: boolean; aside?: React.ReactNode; children: React.ReactNode }> = ({ label, about, first, aside, children }) => (
  <Line className={cn("min-h-14 py-1.5", aside ? "bg-accent-subtle" : "hover:bg-subtle", !first && "border-t border-divider")}>
    <span role="rowheader" className={cn("min-w-0", aside && "flex flex-wrap items-center justify-between gap-x-3 gap-y-1")}>
      <span className="flex min-w-0 flex-col">
        <span className="text-status-line font-medium text-primary">{label}</span>
        {about && <span className="text-label font-normal text-tertiary">{about}</span>}
      </span>
      {aside && <span className="flex items-center gap-3 text-label font-normal text-secondary">{aside}</span>}
    </span>
    {children}
  </Line>
);

/** A place in a row; empty where the thing has no such box. */
export const GridCell: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <span role="cell" className="min-w-0">{children}</span>
);

/** The rows of one part of the product, which fold away. */
export const GridGroup: React.FC<{
  icon: IconSvgElement;
  title: string;
  mark?: React.ReactNode;
  count?: string;
  foldLabel: string;
  folded: boolean;
  onFold: () => void;
  children: React.ReactNode;
}> = ({ icon, title, mark, count, foldLabel, folded, onFold, children }) => (
  <div role="rowgroup" className="border-t border-divider">
    <div className={cn("flex items-center gap-3 px-[34px] pt-5", folded ? "pb-5" : "pb-3")}>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-accent-text">
        <Icon icon={icon} size="md" />
      </span>
      <h2 className="text-section-title text-primary">
        <button type="button" aria-expanded={!folded} aria-label={foldLabel} onClick={onFold} className="flex items-center gap-3 rounded-control outline-none focus-visible:shadow-focus">
          {title}
          {mark}
          <Icon icon={folded ? ArrowDown01Icon : ArrowUp01Icon} size="sm" className="text-secondary" />
        </button>
      </h2>
      {count && <span className="ml-auto text-label font-normal text-tertiary tabular-nums">{count}</span>}
    </div>
    {!folded && children}
  </div>
);
