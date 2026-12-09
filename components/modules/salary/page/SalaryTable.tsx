"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Icon } from "@/components/desact/icon";
import { TruncatedText } from "@/components/ui/DataTable";
import { GroupBandLabel } from "@/components/ui/Grouping";
import { PersonAvatar } from "@/components/modules/organization/components/PeopleTable/PeopleCell";
import { cn } from "@/lib/cn";
import type { SalaryPersonDTO } from "@/models/salary";

export type SalaryColumn = { key: string; label: string; icon?: IconSvgElement; align?: "end" };

/**
 * The tabs' grids. Person gives up to 60 of its 320 before the window scrolls sideways, so both tabs fit a 1440 screen
 * with the sidebar open. The pay period's tracks live in the stylesheet: beside noddo's panel they pull in so all five
 * columns still fit.
 */
export const PAY_PERIOD_GRID = "var(--salary-pay-period-grid)";
export const SALARIES_GRID = "minmax(260px,320px) 190px 170px 170px 260px minmax(0,1fr)";
/** The least width of each grid's tracks, under which it scrolls sideways. */
export const PAY_PERIOD_MIN = "var(--salary-pay-period-min)";
export const SALARIES_MIN = `${260 + 190 + 170 + 170 + 260}px`;

export const profileTab = (id: string, tab: "salary" | "attendance") => `/organization/people/${id}/${tab}`;

/**
 * The Salary page's table, in the People table's look through its shared `people-grid` styles. No checkboxes — the
 * page selects nothing — so Person starts on the margin.
 */
export function SalaryGrid({
  columns,
  template,
  overlay,
  children,
  label,
  minWidth,
  footer,
}: {
  columns: SalaryColumn[];
  template: string;
  /** The tracks' least width as a CSS length, the edges added here. */
  minWidth: string;
  /** Instead of rows: a state centred in the free area under the titles. */
  overlay?: ReactNode;
  children?: ReactNode;
  label: string;
  /** Pinned under the rows; it scrolls sideways with the columns, so each figure stays under its own. */
  footer?: ReactNode;
}) {
  return (
    <div
      role="table"
      aria-label={label}
      className="people-grid scroll-thumb @container relative flex min-h-0 flex-1 flex-col overflow-auto"
    >
      <div className="flex min-h-full flex-col" style={{ minWidth: `calc(${minWidth} + 2 * var(--edge))` }}>
        <div role="row" data-grid-row="head" style={{ gridTemplateColumns: template }}>
          {columns.map((c) => (
            <span
              key={c.key}
              role="columnheader"
              className={cn(
                "flex h-full min-w-0 items-center gap-1.5 px-3 text-label font-normal whitespace-nowrap text-tertiary",
                c.align === "end" && "justify-end",
              )}
            >
              {c.icon ? <Icon icon={c.icon} size="sm" className="size-3.5 shrink-0" /> : null}
              {c.label ? <span className="truncate">{c.label}</span> : null}
            </span>
          ))}
        </div>
        {overlay ? (
          <div className="sticky left-0 flex min-h-0 w-[100cqw] flex-1 flex-col">{overlay}</div>
        ) : (
          <div role="rowgroup">{children}</div>
        )}
        {footer && !overlay ? <div className="sticky bottom-0 mt-auto bg-card px-(--edge) pt-2">{footer}</div> : null}
      </div>
    </div>
  );
}

/** The Person cell: avatar and full name, cut with … and whole in the tooltip. */
export function PersonCell({ person, link }: { person: SalaryPersonDTO; link?: boolean }) {
  const name = (
    <span className="flex min-w-0 items-center gap-2.5">
      <PersonAvatar name={person.fullName} avatarUrl={person.avatarUrl} size="row" />
      <TruncatedText text={person.fullName} className="text-body font-medium text-primary" />
    </span>
  );
  return (
    <span role="cell" data-col="name" className="flex min-w-0 items-center px-3">
      {link ? (
        <Link href={profileTab(person.id, "salary")} className="flex min-w-0 outline-none hover:text-accent-text focus-visible:underline [&:hover_span]:text-accent-text">
          {name}
        </Link>
      ) : (
        name
      )}
    </span>
  );
}

export const NumberCell = ({ children, className, start = false }: { children: ReactNode; className?: string; start?: boolean }) => (
  <span role="cell" className={cn("min-w-0 truncate px-3 text-body tabular-nums", !start && "text-right", className)}>
    {children}
  </span>
);

/** ⌄ at the end of a hovered row — opens the row in place; ↑ while open. */
export function OpenToggle({ open, label, onClick }: { open: boolean; label: string; onClick: () => void }) {
  return (
    <span role="cell" className="flex items-center justify-center">
      <button
        type="button"
        aria-expanded={open}
        aria-label={label}
        onClick={onClick}
        className={cn(
          "flex size-7 items-center justify-center rounded-control border border-field bg-card text-secondary outline-none focus-visible:shadow-focus",
          open ? "opacity-100" : "opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 touch:opacity-100",
        )}
      >
        <Icon icon={ArrowDown01Icon} size="sm" className={cn("transition-transform", open && "rotate-180")} />
      </button>
    </span>
  );
}

/** One band of a grouped list: the People / Calendar band — label and count, no sums — that folds. */
export function SalaryGroupSection({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const t = useTranslations("salary");
  return (
    <div role="rowgroup" aria-label={title || t("page.person")} data-grid-section="" data-collapsed={collapsed || undefined}>
      <button
        type="button"
        data-grid-band=""
        aria-expanded={!collapsed}
        onClick={() => setCollapsed((c) => !c)}
        className="text-left outline-none focus-visible:shadow-focus"
      >
        <GroupBandLabel title={title} count={count} collapsed={collapsed} />
      </button>
      {collapsed ? null : children}
    </div>
  );
}

/** A row while the list loads: a circle and a bar in Person, a bar in each number. */
export function SalarySkeletonRow({
  template,
  cells,
  index,
  start = false,
}: {
  template: string;
  cells: number;
  index: number;
  /** The bars at the cells' left, for a tab whose columns are left-aligned. */
  start?: boolean;
}) {
  const widths = ["w-16", "w-20", "w-14", "w-18"];
  return (
    <div data-grid-row="body" aria-hidden style={{ gridTemplateColumns: template }}>
      <span className="flex items-center gap-2.5 px-3">
        <span className="size-7 shrink-0 shimmer rounded-pill bg-mist" />
        <span className={cn("h-2.5 shimmer rounded-pill bg-mist", index % 2 ? "w-30" : "w-24")} />
      </span>
      {Array.from({ length: cells }).map((_, i) => (
        <span key={i} className={cn("flex px-3", !start && "justify-end")}>
          <span className={cn("h-2.5 shimmer rounded-pill bg-mist", widths[(index + i) % widths.length])} />
        </span>
      ))}
    </div>
  );
}
