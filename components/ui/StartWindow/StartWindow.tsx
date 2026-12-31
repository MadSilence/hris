"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { FilterChip } from "@/components/ui/FilterChip";
import { cn } from "@/lib/cn";

/**
 * The window every "create" opens: describe it to noddo AI, or pick something to start from, or start from scratch.
 * The cards scroll inside and fade at the lower edge; the footer stays.
 */
export const StartWindow = <Chip extends string>({ open, onOpenChange, title, describe, section, sectionRef, chips, chip, onChip, scratch, children }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** The noddo AI field with its label. */
  describe?: React.ReactNode;
  section: string;
  sectionRef?: React.Ref<HTMLDivElement>;
  /** What the cards are narrowed by; null while they are not there to narrow. */
  chips: readonly { id: Chip | null; label: string }[] | null;
  chip: Chip | null;
  onChip: (chip: Chip | null) => void;
  scratch: { label: string; onClick: () => void; loading?: boolean };
  children: React.ReactNode;
}) => {
  const tCommon = useTranslations("common");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        hideClose
        aria-describedby={undefined}
        className="flex h-[836px] max-h-[calc(100dvh-4rem)] flex-col gap-0 bg-card p-0 sm:max-w-[960px]"
      >
        <DialogHeader className="flex-row items-center justify-between gap-4 px-6 pt-6 pr-6">
          <DialogTitle>{title}</DialogTitle>
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="icon" className="text-secondary" aria-label={tCommon("actions.close")}>
              <Icon icon={Cancel01Icon} />
            </Button>
          </DialogClose>
        </DialogHeader>

        {describe && <div className="flex shrink-0 flex-col px-6 pt-4">{describe}</div>}

        <div ref={sectionRef} className="flex shrink-0 flex-col gap-3 px-6 pt-6">
          <div className="flex items-center gap-3">
            <h3 className="shrink-0 text-card-title text-primary">{section}</h3>
            <span aria-hidden className="h-px flex-1 bg-divider" />
          </div>
          {chips && (
            <div className="flex flex-wrap gap-2" role="group" aria-label={section}>
              {chips.map(({ id, label }) => (
                <FilterChip key={id ?? ""} noCheck selected={chip === id} onClick={() => onChip(id)}>
                  {label}
                </FilterChip>
              ))}
            </div>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4 [mask-image:linear-gradient(to_bottom,black_calc(100%-48px),transparent)]">
          {children}
        </div>

        <DialogFooter className="shrink-0 border-t border-divider px-6 py-4">
          <Button type="button" variant="secondary" loading={scratch.loading} onClick={scratch.onClick}>
            {scratch.label}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const GRID = "grid grid-cols-1 gap-3 sm:grid-cols-3";

export const StartCards: React.FC<{ children: React.ReactNode }> = ({ children }) => <ul className={GRID}>{children}</ul>;

type StartCardProps = {
  /** Top left: its category, or whose it is. */
  kind: React.ReactNode;
  /** Top right, quiet. */
  count?: string;
  name: string;
  lines: readonly { icon: IconSvgElement; text: string }[];
  /** What a press does: a page to go to, or an act. */
  href?: string;
  onClick?: () => void;
};

/** One thing to start from; without a link or an action it is only read. */
export const StartCard: React.FC<StartCardProps> = ({ kind, count, name, lines, href, onClick }) => {
  const card = "flex w-full flex-col gap-2.5 rounded-card border border-divider bg-card p-4 text-left no-underline shadow-card";
  const live = "transition-colors duration-(--duration-hover) hover:border-strong hover:bg-subtle focus-visible:shadow-focus focus-visible:outline-none";
  const content = (
    <>
      <span className="flex justify-between gap-2 text-hint text-tertiary">
        <span>{kind}</span>
        {count && <span className="tabular-nums">{count}</span>}
      </span>
      <span className="-mt-1.5 line-clamp-2 text-card-title text-primary">{name}</span>
      <span className="flex flex-col gap-1 text-label font-normal text-secondary">
        {lines.map(({ icon, text }) => (
          <span key={text} className="flex items-center gap-2">
            <Icon icon={icon} size="sm" className="shrink-0 text-tertiary" />
            <span className="truncate">{text}</span>
          </span>
        ))}
      </span>
    </>
  );
  return (
    <li className="flex">
      {href !== undefined ? (
        <Link href={href} className={cn(card, live)}>{content}</Link>
      ) : onClick ? (
        <button type="button" onClick={onClick} className={cn(card, live)}>{content}</button>
      ) : (
        <div className={card}>{content}</div>
      )}
    </li>
  );
};

/** Six cards in the grid's shape. */
export const StartCardsSkeleton: React.FC = () => (
  <ul className={GRID} aria-busy="true">
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <li key={i} className="flex flex-col gap-2.5 rounded-card border border-divider p-4">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </li>
    ))}
  </ul>
);
