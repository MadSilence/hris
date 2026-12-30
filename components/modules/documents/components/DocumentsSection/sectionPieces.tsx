"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowUp01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { TableCell, TableHead, TableRow } from "@/components/desact/table";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import type { ColumnFit, FittedTable } from "@/components/ui/FittedColumns";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { PersonName } from "@/components/ui/PersonName";
import { TagChip } from "@/components/ui/TagChip";

/*
 * Every column fits its content (`FittedColumns`): the name and the people as People's Name and Manager, the dates
 * and statuses short. No column goes under its whole title nor a date under its own width; past that the table
 * scrolls sideways with the name held.
 */
export const NAME_FIT: ColumnFit = { cap: 320, least: 240, guess: 260 };
export const PERSON_FIT: ColumnFit = { cap: 240, least: 128, guess: 180 };
export const DATE_FIT: ColumnFit = { cap: 140, least: 100, guess: 120, whole: true };
export const STATUS_FIT: ColumnFit = { cap: 140, least: 90, guess: 120 };
export const OTHER_FIT: ColumnFit = { cap: 240, least: 100, guess: 140 };

/** The frame of a view's table: its least width is the sum of its columns' least widths. */
export const frameOf = (fit: FittedTable, nameAt = 0) => ({
  scrollRef: fit.frameRef,
  nameMin: fit.least[nameAt],
  fixedWidths: fit.least.slice(nameAt + 1),
});

/** A header drawn as sorted, for a list the backend always orders one way (Expires ↑, Due ↑). */
export function SortedHead({ label, style }: { label: string; style?: React.CSSProperties }) {
  return (
    <TableHead style={style}>
      <span className="inline-flex items-center gap-1 text-primary">
        {label}
        <Icon icon={ArrowUp01Icon} size="sm" className="size-3.5" />
      </span>
    </TableHead>
  );
}

/** A person in a cell: their photo or initials, and the name. */
export function PersonCell({ id, name, avatarUrl }: { id?: string | null; name: string | null | undefined; avatarUrl?: string | null }) {
  if (!name) return <span className="text-tertiary">—</span>;
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <PersonAvatar name={name} avatarUrl={avatarUrl} size={22} />
      <PersonName id={id} name={name} className="truncate text-body leading-[18px] text-primary" />
    </span>
  );
}

export function CategoryCell({ name }: { name: string | null | undefined }) {
  return name ? <TagChip color={null} size="sm">{name}</TagChip> : <span className="text-tertiary">—</span>;
}

/** What the filters have to do with a view's empty list: "no match" and the way to clear them. */
export type SectionNarrowing = { filtered: boolean; onClearAction: () => void };

export function SectionEmpty({
  scene,
  title,
  body,
  action,
  filtered,
  onClearAction,
}: SectionNarrowing & { scene: "documents" | "signing" | "requests"; title: string; body: string; action?: React.ReactNode }) {
  const t = useTranslations("signing");
  return filtered ? (
    <NoResults
      scene="no-match-s"
      title={t("section.empty.noMatch")}
      hint={t("section.empty.noMatchBody")}
      action={<Button type="button" variant="secondary" onClick={onClearAction}>{t("section.clearAll")}</Button>}
    />
  ) : (
    <EmptyState scene={scene} title={title} description={body} action={action} />
  );
}

export function SectionFailed({ error, onRetryAction }: { error: unknown; onRetryAction: () => void }) {
  const t = useTranslations("signing");
  return <ErrorState error={error} title={t("section.error")} message={t("section.errorBody")} onRetry={onRetryAction} />;
}

/** The header stays; each row is skeleton per cell, with shimmer. */
export function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <TableRow key={i} className="h-12 hover:bg-transparent" aria-hidden>
          <TableCell colSpan={99}>
            <span className="flex items-center gap-4">
              <Skeleton className="size-4 rounded-glyph" />
              <Skeleton className="size-7 rounded-control" />
              <Skeleton className="h-2.5 w-48" />
              <span className="ml-auto flex items-center gap-4">
                <Skeleton className="size-[22px] rounded-pill" />
                <Skeleton className="h-2.5 w-24" />
                <Skeleton className="h-2.5 w-[72px]" />
                <Skeleton className="h-2.5 w-[90px]" />
                <Skeleton className="h-2.5 w-[70px]" />
                <Skeleton className="h-2.5 w-[76px]" />
              </span>
            </span>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}
