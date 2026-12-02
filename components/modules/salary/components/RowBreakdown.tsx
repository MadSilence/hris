"use client";

import type { ReactNode } from "react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { Icon } from "@/components/desact/icon";
import { TruncatedText } from "@/components/ui/DataTable";
import { cn } from "@/lib/cn";

export type Tone = "neutral" | "minus" | "plus";

/** The colour of an amount by its sign (SL02): taken off in the declined red, added in the approved green. */
export const toneClass = (tone: Tone): string =>
  tone === "minus" ? "text-status-declined-text" : tone === "plus" ? "text-status-approved-text" : "text-primary";

export const toneOf = (amount: number): Tone => (amount < 0 ? "minus" : amount > 0 ? "plus" : "neutral");

export type BreakdownLine = { key: string; what: string; detail?: string | null; amount: string; tone: Tone };

/**
 * A row opened in place (SL03–SL05, PP03): a compact block, 600 wide, three columns — what · details · amount — 40
 * high each, then **To be paid** 15/22 600 under a strong line, then the links on one line. The lines are the
 * caller's words; this only lays them out.
 */
export function RowBreakdown({
  lines,
  totalLabel,
  total,
  links,
  aside,
  className,
}: {
  lines: BreakdownLine[];
  totalLabel: string;
  total: string;
  /** Open salary ›, Open attendance › — on the left of the links' line. */
  links?: ReactNode;
  /** All pay periods › — on the same line, its right edge under the To be paid amount (PP12). */
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex w-150 max-w-full flex-col", className)}>
      {lines.map((line) => (
        <div key={line.key} className="grid h-10 grid-cols-[130px_minmax(0,1fr)_110px] items-center gap-4 border-b border-divider px-3 text-body">
          <TruncatedText text={line.what} className="text-primary" />
          <TruncatedText text={line.detail ?? ""} className="text-tertiary" />
          <span className={cn("text-right tabular-nums", toneClass(line.tone))}>{line.amount}</span>
        </div>
      ))}
      <div className="grid h-10 grid-cols-[130px_minmax(0,1fr)_110px] items-center gap-4 border-t border-strong px-3 text-card-title text-primary">
        <span>{totalLabel}</span>
        <span />
        <span className="text-right tabular-nums">{total}</span>
      </div>
      {links || aside ? (
        <div className="flex items-center justify-between gap-1 pt-2">
          <div className="flex items-center gap-1">{links}</div>
          {aside}
        </div>
      ) : null}
    </div>
  );
}

/** "Open salary ›" — a small quiet link in the accent (SL03, `page-row-links`). */
export function BreakdownLink({ href, onClick, children }: { href?: string; onClick?: () => void; children: ReactNode }) {
  const className =
    "inline-flex h-8 items-center gap-2 rounded-control px-3 text-label font-medium text-accent-text outline-none hover:bg-accent-subtle focus-visible:shadow-focus";
  const body = (
    <>
      {children}
      <Icon icon={ArrowRight01Icon} size="sm" className="size-3.5" />
    </>
  );
  return href ? (
    <Link href={href} className={className}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {body}
    </button>
  );
}
