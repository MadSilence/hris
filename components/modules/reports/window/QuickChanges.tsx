"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, Calendar03Icon } from "@hugeicons/core-free-icons";
import type { ReportFieldDTO } from "@/api/modules/reports/dto";
import { compactTrigger } from "@/components/audience/ConditionChrome";
import { Button } from "@/components/desact/button";
import { ChoiceMenu } from "@/components/desact/choice-menu";
import { Icon } from "@/components/desact/icon";
import { DatePicker } from "@/components/ui/DatePicker";
import { cn } from "@/lib/cn";
import { dateToISO, useDateFormatter, useDisplayLocale } from "@/lib/date";
import { DATE_CHOICES, RANGE_CHOICES, type DateChoice, type RangeChoice, type ReportView } from "./reportView";

type DateKey = (typeof DATE_CHOICES)[number] | "PICK";

/** A small select in the filters' look: its name in grey, the value, the arrow. A changed one is marked in the accent. */
const QuickTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<"button"> & { name?: string; value: string; changed: boolean; calendar?: boolean }
>(({ name, value, changed, calendar, className, ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    data-changed={changed || undefined}
    className={cn(
      compactTrigger,
      "w-auto",
      changed && "border-accent bg-accent-subtle text-accent-text hover:bg-accent-subtle",
      className,
    )}
    {...props}
  >
    <span className="flex min-w-0 items-center gap-1.5">
      {calendar ? <Icon icon={Calendar03Icon} size="sm" className="size-3.5 shrink-0" /> : null}
      {name ? <span className={changed ? "text-accent-text" : "text-tertiary"}>{name}</span> : null}
      <span className="truncate">{value}</span>
    </span>
    <Icon icon={ArrowDown01Icon} size="sm" className="size-3 shrink-0 text-tertiary" />
  </button>
));
QuickTrigger.displayName = "QuickTrigger";

const currencyName = (locale: string | undefined, code: string): string => {
  try {
    return new Intl.DisplayNames(locale, { type: "currency" }).of(code) ?? code;
  } catch {
    return code;
  }
};

export type QuickChangeOptions = {
  split: ReportFieldDTO[];
  /** The field the report is split by, as saved. */
  savedSplit?: string | null;
  date: boolean;
  range: boolean;
  currencies: string[];
};

/**
 * The quick-change row: Split by, the date or the period, the currency — each changes the view for now. Under it,
 * once something changed, the line saying the report itself stayed as it was, with Reset and Save a copy.
 */
export const QuickChanges: React.FC<{
  options: QuickChangeOptions;
  view: ReportView;
  onChange: (view: ReportView) => void;
  onReset: () => void;
  onSaveCopy?: () => void;
}> = ({ options, view, onChange, onReset, onSaveCopy }) => {
  const t = useTranslations("reports.window.quick");
  const formatDate = useDateFormatter();
  const locale = useDisplayLocale();
  const [picking, setPicking] = React.useState(false);
  const changed = Boolean(view.split || view.date || view.range);
  const hasAny = options.split.length > 0 || options.date || options.range || options.currencies.length > 0;
  if (!hasAny) return null;

  const splitValue = view.split ?? options.savedSplit ?? options.split[0]?.id ?? "";
  const dateKey: DateKey = view.date ? (typeof view.date === "string" ? view.date : "PICK") : "TODAY";
  const dateWords = (key: DateKey) => t(`dates.${key}`);
  const dateShown =
    view.date && typeof view.date !== "string" ? formatDate(view.date.date, { style: "medium" }) : dateWords(dateKey);
  const currency = view.currency ?? options.currencies[0] ?? "";

  return (
    <div className="flex flex-col gap-3 px-10 pt-4">
      <div className="flex flex-wrap items-center gap-2">
        {options.split.length > 0 ? (
          <ChoiceMenu<string>
            label={t("splitBy")}
            options={options.split.map((f) => ({ value: f.id, label: f.label }))}
            value={splitValue}
            onChange={(field) => onChange({ ...view, split: field === options.savedSplit ? null : field })}
            trigger={
              <QuickTrigger
                name={t("splitBy")}
                value={options.split.find((f) => f.id === splitValue)?.label ?? ""}
                changed={Boolean(view.split)}
              />
            }
          />
        ) : null}
        {options.date ? (
          <ChoiceMenu<DateKey>
            label={t("date")}
            options={[...DATE_CHOICES, "PICK" as const].map((key) => ({ value: key, label: dateWords(key) }))}
            value={dateKey}
            onChange={(key) => {
              if (key === "PICK") {
                setPicking(true);
                return;
              }
              setPicking(false);
              onChange({ ...view, date: key === "TODAY" ? null : (key satisfies DateChoice) });
            }}
            trigger={<QuickTrigger value={dateShown} changed={Boolean(view.date)} calendar aria-label={t("date")} />}
          />
        ) : null}
        {options.date && picking ? (
          <DatePicker
            value={view.date && typeof view.date !== "string" ? view.date.date : ""}
            max={dateToISO(new Date())}
            ariaLabel={t("dates.PICK")}
            clearable={false}
            onChange={(date) => {
              if (date) onChange({ ...view, date: { date } });
            }}
            className="w-[160px]"
          />
        ) : null}
        {options.range ? (
          <ChoiceMenu<RangeChoice | "SAVED">
            label={t("period")}
            options={[
              { value: "SAVED" as const, label: t("ranges.SAVED") },
              ...RANGE_CHOICES.map((key) => ({ value: key, label: t(`ranges.${key}`) })),
            ]}
            value={view.range ?? "SAVED"}
            onChange={(key) => onChange({ ...view, range: key === "SAVED" ? null : key })}
            trigger={
              <QuickTrigger
                value={t(`ranges.${view.range ?? "SAVED"}`)}
                changed={Boolean(view.range)}
                calendar
                aria-label={t("period")}
              />
            }
          />
        ) : null}
        {options.currencies.length > 0 ? (
          <ChoiceMenu<string>
            label={t("currency")}
            options={options.currencies.map((code) => ({
              value: code,
              label: t("currencyOption", { code, name: currencyName(locale, code) }),
            }))}
            value={currency}
            onChange={(code) => onChange({ ...view, currency: code === options.currencies[0] ? null : code })}
            trigger={<QuickTrigger name={t("in")} value={currency} changed={false} aria-label={t("currency")} />}
          />
        ) : null}
      </div>
      {changed ? (
        <div data-slot="report-view-changed" className="flex flex-wrap items-center gap-3">
          <span className="text-label font-normal text-secondary">{t("changed")}</span>
          <Button type="button" variant="link" size="sm" onClick={() => { setPicking(false); onReset(); }}>
            {t("reset")}
          </Button>
          {onSaveCopy ? (
            <Button type="button" variant="secondary" size="sm" onClick={onSaveCopy}>
              {t("saveCopy")}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
