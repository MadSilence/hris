"use client";

import type { FC, ReactNode } from "react";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

export type Figure = { value: ReactNode; label: string } | null;

/** One line of the calendars' list. With `href` the whole of it opens the page its `title` names. */
export const ListRow: FC<{
  mark: ReactNode;
  title: string;
  chips?: ReactNode;
  about: ReactNode;
  href?: string;
  /** Three columns, a `null` leaves its place empty. */
  figures?: Figure[];
  /** A button in place of the arrow; the figures then stand right before it. */
  action?: ReactNode;
}> = ({ mark, title, chips, about, href, figures = [], action }) => (
  <li
    className={cn(
      "relative grid min-w-[640px] items-center gap-5 border-t border-divider px-[30px] py-[18px] first:border-t-0",
      action
        ? figures.length > 0 ? "grid-cols-[minmax(0,1fr)_120px_auto]" : "grid-cols-[minmax(0,1fr)_auto]"
        : "grid-cols-[minmax(0,1fr)_120px_90px_150px_24px]",
      href && "hover:bg-accent-subtle",
    )}
  >
    <div className="flex min-w-0 items-center gap-3">
      {mark}
      <div className="flex min-w-0 flex-col">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          {href ? (
            <Link
              href={href}
              className="min-w-0 text-record font-semibold break-words text-primary no-underline outline-none after:absolute after:inset-0 focus-visible:after:shadow-focus"
            >
              {title}
            </Link>
          ) : (
            <span className="min-w-0 text-record font-semibold break-words text-primary">{title}</span>
          )}
          {chips}
        </div>
        <div className="text-label font-normal break-words text-tertiary">{about}</div>
      </div>
    </div>
    {figures.map((figure, column) => (
      <span key={column} className="flex min-w-0 flex-col">
        {figure && (
          <>
            <span className="text-section-title text-primary tabular-nums">{figure.value}</span>
            <span className="text-hint text-tertiary">{figure.label}</span>
          </>
        )}
      </span>
    ))}
    {action ?? <Icon icon={ArrowRight01Icon} size="sm" className="justify-self-end text-tertiary" />}
  </li>
);

/** Plain words beside the name: which calendar is the company's own. */
export const ChipText: FC<{ children: ReactNode }> = ({ children }) => (
  <span className="shrink-0 text-hint font-medium text-accent-text">{children}</span>
);

export const Chip: FC<{ children: ReactNode }> = ({ children }) => (
  <span className="inline-flex h-[22px] shrink-0 items-center rounded-pill bg-accent-subtle px-2 text-hint font-medium text-accent-text">
    {children}
  </span>
);

export const ListRowSkeleton: FC = () => (
  <li className="flex min-h-[79px] items-center gap-3 border-t border-divider px-[30px] py-[18px] first:border-t-0">
    <span className="shimmer size-8 shrink-0 rounded-pill bg-mist" />
    <span className="flex flex-1 flex-col gap-2">
      <span className="shimmer block h-[18px] w-40 rounded-control bg-mist" />
      <span className="shimmer block h-3.5 w-64 max-w-full rounded-control bg-mist" />
    </span>
    <span className="shimmer block h-9 w-24 rounded-control bg-mist" />
    <span className="shimmer block h-9 w-24 rounded-control bg-mist" />
  </li>
);
