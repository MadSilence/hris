"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

/**
 * Cards two to a row, the same on Overview and on a category's page. Measured on its own width: a card never gets
 * narrower than 280, so below two of those the row holds one.
 */
export const CardGrid: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="@container/cards">
    <div className="grid grid-cols-1 gap-5 @min-[580px]/cards:grid-cols-2">{children}</div>
  </div>
);

/** A section of Overview: its name and line, "All {n} reports" when it holds more than it shows, and its cards. */
export const ReportSection = React.forwardRef<
  HTMLElement,
  { id: string; name: string; line: string; total?: number; allHref?: string; shown?: number; children: React.ReactNode }
>(({ id, name, line, total, allHref, shown = 0, children }, ref) => {
  const t = useTranslations("reports.overview");
  return (
    <section ref={ref} id={id} aria-labelledby={`${id}-name`} className="flex scroll-mt-24 flex-col gap-4">
      <div className="flex items-end justify-between gap-6">
        <span className="flex min-w-0 flex-col gap-1">
          <h2 id={`${id}-name`} className="text-report-section text-primary">
            {name}
          </h2>
          <span className="text-label font-normal text-tertiary">{line}</span>
        </span>
        {allHref && total !== undefined && total > shown ? (
          <Link
            href={allHref}
            className="inline-flex shrink-0 items-center gap-1 text-label leading-5 font-medium text-accent-text no-underline hover:underline"
          >
            {t("all", { count: total })}
            <Icon icon={ArrowRight01Icon} size="sm" className="size-3.5" />
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
});
ReportSection.displayName = "ReportSection";
