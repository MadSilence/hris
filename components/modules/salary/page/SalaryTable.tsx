"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { TruncatedText } from "@/components/ui/DataTable";
import { useScrollFade } from "@/components/ui/ScrollFade";
import { GroupBandLabel } from "@/components/ui/Grouping";
import { PersonAvatar } from "@/components/modules/organization/components/PeopleTable/PeopleCell";
import { cn } from "@/lib/cn";
import type { SalaryPersonDTO } from "@/models/salary";

export type SalaryColumn = { key: string; label: string; align?: "end" };

/** The pay period tab's grid (SL02): Person 320 · To be paid · Salary · Taken off · Added (190 each) · ⌄ · the rest. */
export const PAY_PERIOD_GRID = "320px repeat(4,190px) 60px minmax(0,1fr)";
/** The Salaries tab's grid (SL18): Person 320 · Salary · Last raise · Since · Next change. */
export const SALARIES_GRID = "320px 190px 190px 190px minmax(240px,1fr)";

export const profileTab = (id: string, tab: "salary" | "attendance") => `/organization/people/${id}/${tab}`;

/**
 * The Salary page's table — the Organization › People table's look, shared through its `people-grid` styles (B7, PM3):
 * column titles 40 with no vertical line, rows 48, lines inset to the page's margin, the hover plate, the vertical line
 * after Person in the rows only; the titles stay on top while the list scrolls, the bottom fades. No checkboxes — the
 * page selects nothing — so Person starts on the margin.
 */
export function SalaryGrid({
  columns,
  template,
  overlay,
  children,
  label,
}: {
  columns: SalaryColumn[];
  template: string;
  /** Instead of rows: a state centred in the free area under the titles (SL09–SL13). */
  overlay?: ReactNode;
  children?: ReactNode;
  label: string;
}) {
  const fadeRef = useScrollFade<HTMLDivElement>();
  return (
    <div
      ref={fadeRef}
      role="table"
      aria-label={label}
      className="people-grid scroll-thumb @container relative flex min-h-0 flex-1 flex-col overflow-auto"
    >
      <div className="flex min-h-full min-w-[calc(1200px+2*var(--edge))] flex-col">
        <div role="row" data-grid-row="head" style={{ gridTemplateColumns: template }}>
          {columns.map((c) => (
            <span
              key={c.key}
              role="columnheader"
              className={cn("flex h-full items-center px-3 text-label font-normal whitespace-nowrap text-tertiary", c.align === "end" && "justify-end")}
            >
              {c.label}
            </span>
          ))}
        </div>
        {overlay ? (
          <div className="sticky left-0 flex min-h-0 w-[100cqw] flex-1 flex-col">{overlay}</div>
        ) : (
          <div role="rowgroup">
            {children}
            {/* Room for the fade, so the last row can be read once scrolled to. */}
            <div aria-hidden className="h-18 flex-none" />
          </div>
        )}
      </div>
    </div>
  );
}

/** The Person cell (SL02, SL15): avatar 28 and the full name, cut with … and whole in the light tooltip. */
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

/** A number cell, right-aligned (SL02). */
export const NumberCell = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span role="cell" className={cn("min-w-0 truncate px-3 text-right text-body tabular-nums", className)}>
    {children}
  </span>
);

/** ⌄ at the end of a hovered row (SL02) — opens the row in place; ↑ while open. */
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

/** One band of a grouped list (SL06, SL08): the People / Calendar band — label and count, no sums — that folds. */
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

/** A row while the list loads (SL11): a circle and a bar in Person, a bar in each number. */
export function SalarySkeletonRow({ template, cells, index }: { template: string; cells: number; index: number }) {
  const widths = ["w-16", "w-20", "w-14", "w-18"];
  return (
    <div data-grid-row="body" aria-hidden style={{ gridTemplateColumns: template }}>
      <span className="flex items-center gap-2.5 px-3">
        <span className="size-7 shrink-0 shimmer rounded-pill bg-mist" />
        <span className={cn("h-2.5 shimmer rounded-pill bg-mist", index % 2 ? "w-30" : "w-24")} />
      </span>
      {Array.from({ length: cells }).map((_, i) => (
        <span key={i} className="flex justify-end px-3">
          <span className={cn("h-2.5 shimmer rounded-pill bg-mist", widths[(index + i) % widths.length])} />
        </span>
      ))}
    </div>
  );
}
