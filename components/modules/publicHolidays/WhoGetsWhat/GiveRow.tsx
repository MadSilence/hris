"use client";

import type { FC, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

/** One row of a section: who, how many, and what they get. */
export const GiveRow: FC<{
  name: string;
  /** Before the name: a person's picture. */
  mark?: ReactNode;
  /** After the name: the headquarters' house. */
  after?: ReactNode;
  people?: number | null;
  /** The name is ours, not the company's: it stays on one line and what they get gives way. */
  oneLine?: boolean;
  children: ReactNode;
}> = ({ name, mark, after, people, oneLine, children }) => {
  const t = useTranslations("holidays.way");
  return (
    <div className="flex flex-col gap-2 py-3 @min-[560px]/page:flex-row @min-[560px]/page:items-start @min-[560px]/page:gap-5">
      <div className={cn("flex min-h-9 flex-1 items-center gap-2", oneLine ? "whitespace-nowrap" : "min-w-0")}>
        {mark}
        <span className={cn("text-record font-medium text-primary", !oneLine && "min-w-0 break-words")}>{name}</span>
        {after}
        {people != null && (
          <span className="shrink-0 text-label font-normal text-tertiary">{t("people", { n: people })}</span>
        )}
      </div>
      <div className={cn("w-full @min-[560px]/page:w-[260px]", oneLine ? "min-w-0" : "shrink-0")}>{children}</div>
    </div>
  );
};

/** The rows of a section, a hairline between them. */
export const GiveRows: FC<{ children: ReactNode }> = ({ children }) => (
  <div className="-mt-3 -mb-3 divide-y divide-divider">{children}</div>
);

export const SectionHint: FC<{ children: ReactNode }> = ({ children }) => (
  <p className="text-hint text-tertiary">{children}</p>
);
