"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import type { ReportFieldDTO } from "@/api/modules/reports/dto";
import { Button } from "@/components/desact/button";
import { ChoiceMenu } from "@/components/desact/choice-menu";
import { Icon } from "@/components/desact/icon";
import { DatePicker } from "@/components/ui/DatePicker";
import { cn } from "@/lib/cn";
import { useDateFormatter, useDisplayLocale, isoToday } from "@/lib/date";
import { inSentence } from "@/lib/inSentence";
import { DATE_CHOICES, isViewChanged, RANGE_CHOICES, type DateChoice, type RangeChoice, type ReportView } from "./reportView";

type DateKey = (typeof DATE_CHOICES)[number] | "PICK";

/** A chip of the header: a pill with what it shows and the arrow. A changed one is marked in the accent. */
const QuickTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<"button"> & { value: string; changed: boolean }
>(({ value, changed, className, ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    data-changed={changed || undefined}
    className={cn(
      "flex h-8 min-w-0 shrink-0 items-center gap-1.5 rounded-pill border border-field bg-page px-3 text-label text-primary",
      "outline-none transition-colors hover:bg-subtle focus-visible:border-accent focus-visible:shadow-focus",
      "data-[state=open]:border-accent data-[state=open]:shadow-focus",
      changed && "border-accent bg-accent-subtle text-accent-text hover:bg-accent-subtle",
      className,
    )}
    {...props}
  >
    <span className="truncate">{value}</span>
    <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5 shrink-0" />
  </button>
));
QuickTrigger.displayName = "QuickTrigger";

/** "Split by department": a system field reads in lower case inside the sentence; a company's own keeps its name. */
const splitWord = (field: ReportFieldDTO | undefined, locale: string | undefined): string => {
  if (!field) return "";
  return field.id.startsWith("sys:") ? inSentence(field.label, locale) : field.label;
};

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
  /** The report counts only some people, so the view may count everyone instead. */
  somePeople: boolean;
};

type Who = "EVERYONE" | "SOME";

/**
 * The quick-change row: Split by, the date or the period, who it is for, the currency — each changes the view for now.
 * Under it, once something changed, the line saying the report itself stayed as it was, with Reset and Save a copy.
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
  const changed = isViewChanged(view);

  const splitValue = view.split ?? options.savedSplit ?? options.split[0]?.id ?? "";
  const dateKey: DateKey = view.date ? (typeof view.date === "string" ? view.date : "PICK") : "TODAY";
  const dateWords = (key: DateKey) => t(`dates.${key}`);
  const dateShown =
    view.date && typeof view.date !== "string" ? formatDate(view.date.date, { style: "medium" }) : dateWords(dateKey);
  const currency = view.currency ?? options.currencies[0] ?? "";
  const who: Who = options.somePeople && !view.everyone ? "SOME" : "EVERYONE";
  const whoChoices: Who[] = options.somePeople ? ["EVERYONE", "SOME"] : ["EVERYONE"];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {options.split.length > 0 ? (
          <ChoiceMenu<string>
            label={t("splitBy")}
            options={options.split.map((f) => ({ value: f.id, label: f.label }))}
            value={splitValue}
            onChange={(field) => onChange({ ...view, split: field === options.savedSplit ? null : field })}
            trigger={
              <QuickTrigger
                value={t("splitByField", { field: splitWord(options.split.find((f) => f.id === splitValue), locale) })}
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
            trigger={<QuickTrigger value={dateShown} changed={Boolean(view.date)} aria-label={t("date")} />}
          />
        ) : null}
        {options.date && picking ? (
          <DatePicker
            value={view.date && typeof view.date !== "string" ? view.date.date : ""}
            max={isoToday()}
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
                aria-label={t("period")}
              />
            }
          />
        ) : null}
        <ChoiceMenu<Who>
          label={t("who")}
          options={whoChoices.map((key) => ({ value: key, label: t(`whoChoices.${key}`) }))}
          value={who}
          onChange={(key) => onChange({ ...view, everyone: options.somePeople && key === "EVERYONE" ? true : null })}
          trigger={<QuickTrigger value={t(`whoChoices.${who}`)} changed={Boolean(view.everyone)} aria-label={t("who")} />}
        />
        {options.currencies.length > 0 ? (
          <ChoiceMenu<string>
            label={t("currency")}
            options={options.currencies.map((code) => ({
              value: code,
              label: t("currencyOption", { code, name: currencyName(locale, code) }),
            }))}
            value={currency}
            onChange={(code) => onChange({ ...view, currency: code === options.currencies[0] ? null : code })}
            trigger={<QuickTrigger value={t("inCurrency", { code: currency })} changed={false} aria-label={t("currency")} />}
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
