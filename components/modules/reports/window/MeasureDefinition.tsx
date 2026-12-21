"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/desact/popover";

/** The measures whose definition is written; any other has no "How it is counted" rather than an empty card. */
export const DEFINED_MEASURES = [
  "headcount",
  "avg_tenure",
  "median_tenure",
  "span_of_control",
  "transfers",
  "promotions",
  "hires",
  "rehires",
  "retention_rate",
  "early_leavers",
  "leavers",
  "turnover_rate",
  "absence_days",
  "absence_hours",
  "absence_rate",
  "paid_days",
  "unpaid_days",
  "unpaid_hours",
  "sick_days",
  "sick_spells",
  "open_balance",
  "hours",
  "avg_hours_per_person",
  "overtime_hours",
  "cost",
  "processes_started",
  "processes_completed",
  "on_time_rate",
  "avg_days_to_complete",
  "overdue_tasks",
  "monthly_salary",
  "avg_monthly_salary",
  "median_monthly_salary",
  "pay_gap",
  "salary_changes",
  "count",
  "sum",
  "avg",
  "median",
  "min",
  "max",
] as const;

export type DefinedMeasure = (typeof DEFINED_MEASURES)[number];

/** A measure key as a result names it (`avg:attr:…`) to the measure it is. */
export const definedMeasure = (measureKey: string | null | undefined): DefinedMeasure | null => {
  const id = (measureKey ?? "").split(":")[0];
  return (DEFINED_MEASURES as readonly string[]).includes(id) ? (id as DefinedMeasure) : null;
};

/**
 * The quiet "How it is counted" link: pointing at it or focusing it shows the measure's one definition, the same in
 * every report.
 */
export const MeasureDefinition: React.FC<{ measure: DefinedMeasure; name: string }> = ({ measure, name }) => {
  const t = useTranslations("reports.window.definition");
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <button
          type="button"
          aria-describedby={open ? id : undefined}
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          className="text-hint text-tertiary underline decoration-divider underline-offset-2 outline-none hover:text-secondary focus-visible:text-secondary"
        >
          {t("link")}
        </button>
      </PopoverAnchor>
      <PopoverContent
        id={id}
        role="tooltip"
        side="top"
        align="end"
        sideOffset={8}
        className="flex w-[360px] flex-col"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <b className="text-body font-semibold text-primary">{name}</b>
        <p className="mt-1 text-label font-normal text-secondary">{t(`measures.${measure}.what`)}</p>
        <span className="mt-3 text-hint font-semibold text-tertiary">{t("label")}</span>
        <p className="mt-1 text-label font-normal text-secondary">{t(`measures.${measure}.how`)}</p>
        <hr className="my-3 border-divider" />
        <p className="text-hint text-tertiary">{t("same")}</p>
      </PopoverContent>
    </Popover>
  );
};
