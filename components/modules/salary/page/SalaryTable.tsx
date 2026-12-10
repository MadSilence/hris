"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Icon } from "@/components/desact/icon";
import { TruncatedText } from "@/components/ui/DataTable";
import { GroupBandLabel } from "@/components/ui/Grouping";
import { fittedTrack, useMeasuredColumns, type ColumnFit } from "@/components/ui/FittedColumns";
import { PersonAvatar } from "@/components/modules/organization/components/PeopleTable/PeopleCell";
import { cn } from "@/lib/cn";
import type { SalaryPersonDTO } from "@/models/salary";

/** A column's width: fitted to its content (`FittedColumns`), or a fixed track in px. */
export type SalaryColumn = { key: string; label: string; icon?: IconSvgElement; align?: "end"; fit: ColumnFit | number };

/** Person, as People's Name: the avatar and a full name fit; under its least width the table scrolls with it held. */
export const PERSON_FIT: ColumnFit = { cap: 320, least: 196, guess: 260 };
/** An amount in whole units. */
export const MONEY_FIT: ColumnFit = { cap: 140, least: 100, guess: 120 };
export const DATE_FIT: ColumnFit = { cap: 140, least: 100, guess: 110 };
/** A badge or a short phrase ("€4,500 on 1 Apr 2027"). */
export const OTHER_FIT: ColumnFit = { cap: 240, least: 100, guess: 160 };
/** The ⌄ that opens a pay-period row. */
export const OPEN_TRACK = 60;

/** Every row, title and total reads the grid's columns from the table, so they always agree. */
export const SALARY_COLUMNS = "var(--salary-columns)";
/** The pinned total is 12 wider than the rows (its plate reaches past the right line), so it gets a track for that. */
export const TOTAL_COLUMNS = `${SALARY_COLUMNS} 12px`;

/** Person is held on the left while the table scrolls sideways; with no checkbox before it, it starts on the margin. */
const PINNED = { "data-sticky": "name", style: { left: "calc(var(--edge) - 12px)" } } as const;

export const profileTab = (id: string, tab: "salary" | "attendance") => `/organization/people/${id}/${tab}`;

/**
 * The Salary page's table, in the People table's look through its shared `people-grid` styles. No checkboxes — the
 * page selects nothing — so Person starts on the margin.
 */
export function SalaryGrid({
  columns,
  overlay,
  children,
  label,
  measureKey,
  footer,
}: {
  columns: SalaryColumn[];
  /** Instead of rows: a state centred in the free area under the titles. */
  overlay?: ReactNode;
  children?: ReactNode;
  label: string;
  /** The rows' data: a new one measures the columns afresh; the same one only lets them grow. */
  measureKey?: unknown;
  /** Pinned under the rows; it scrolls sideways with the columns, so each figure stays under its own. */
  footer?: ReactNode;
}) {
  const box = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const update = () => el.toggleAttribute("data-scrolled-x", el.scrollLeft > 0);
    update();
    el.addEventListener("scroll", update, { passive: true });
    return () => el.removeEventListener("scroll", update);
  }, []);
  const widths = useMeasuredColumns(
    box,
    columns.map((c) => (typeof c.fit === "number" ? { id: c.key, fixed: `${c.fit}px` } : { id: c.key })),
    measureKey,
    [children, footer],
  );
  const tracks = columns.map((c) => (typeof c.fit === "number" ? { css: `${c.fit}px`, min: c.fit } : fittedTrack(c.fit, widths.get(c.key))));
  const minWidth = tracks.reduce((sum, track) => sum + track.min, 0);

  return (
    <div
      ref={box}
      role="table"
      aria-label={label}
      className="people-grid scroll-thumb @container relative flex min-h-0 flex-1 flex-col overflow-auto"
      style={{ "--salary-columns": tracks.map((track) => track.css).join(" ") } as CSSProperties}
    >
      <div className="flex min-h-full flex-col" style={{ minWidth: `calc(${minWidth}px + 2 * var(--edge))` }}>
        <div role="row" data-grid-row="head" style={{ gridTemplateColumns: SALARY_COLUMNS }}>
          {columns.map((c, i) => (
            <span
              key={c.key}
              role="columnheader"
              {...(i === 0 ? PINNED : {})}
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
        {/* Above the pinned first column, which is sticky too and would paint over the totals. */}
        {footer && !overlay ? <div className="sticky bottom-0 z-2 mt-auto bg-card px-(--edge) pt-2">{footer}</div> : null}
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
    <span role="cell" data-col="name" {...PINNED} className="flex min-w-0 items-center px-3">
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
  cells,
  index,
  start = false,
}: {
  cells: number;
  index: number;
  /** The bars at the cells' left, for a tab whose columns are left-aligned. */
  start?: boolean;
}) {
  const widths = ["w-16", "w-20", "w-14", "w-18"];
  return (
    <div data-grid-row="body" aria-hidden style={{ gridTemplateColumns: SALARY_COLUMNS }}>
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
