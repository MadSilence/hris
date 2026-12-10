"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { cn } from "@/lib/cn";
import type { HomeWidgetSize } from "@/models/home";
import { useReports } from "@/components/modules/reports/hooks";
import { matchesQuery, usePinnedReports, useReadyReports } from "@/components/modules/reports/ready";
import type { HomeWidgetDefinition } from "../catalogue";
import { reportWidgetDefinition } from "./homeReports";
import { reportSizesOf, useWidgetReport } from "./ReportWidget";
import { firstReportSize } from "./reportWidgets";

type Choice = { id: string; name: string };
type ChoiceGroup = { key: string; label: string; items: Choice[] };

/** The reports to choose from, grouped as in Reports: Pinned · Mine · Shared with me · the categories. */
const useReportChoices = (): ChoiceGroup[] => {
  const t = useTranslations("home.reportWidget.picker");
  const tReports = useTranslations("reports");
  const ready = useReadyReports();
  const saved = useReports();
  const { pins } = usePinnedReports();
  return React.useMemo(() => {
    const names = new Map<string, string>([
      ...ready.reports.map((r) => [r.key, r.name] as const),
      ...(saved.data ?? []).map((r) => [r.id, r.name] as const),
    ]);
    const groups: ChoiceGroup[] = [
      { key: "PINNED", label: t("pinned"), items: pins.flatMap((id) => (names.has(id) ? [{ id, name: names.get(id) ?? id }] : [])) },
      { key: "MINE", label: t("mine"), items: (saved.data ?? []).filter((r) => r.level === "OWNER").map((r) => ({ id: r.id, name: r.name })) },
      { key: "SHARED", label: t("shared"), items: (saved.data ?? []).filter((r) => r.level !== "OWNER").map((r) => ({ id: r.id, name: r.name })) },
      ...ready.categories.map((c) => ({
        key: c,
        label: tReports(`categories.${c}.name`),
        items: ready.reports.filter((r) => r.category === c).map((r) => ({ id: r.key, name: r.name })),
      })),
    ];
    return groups.filter((g) => g.items.length > 0);
  }, [ready.reports, ready.categories, saved.data, pins, t, tReports]);
};

/** The field that chooses the report: its own search, the reports grouped, the picked one in accent with a tick. */
const ReportPicker: React.FC<{ value: Choice | null; onChange: (choice: Choice) => void }> = ({ value, onChange }) => {
  const t = useTranslations("home.reportWidget.picker");
  const groups = useReportChoices();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const found = groups
    .map((g) => ({ ...g, items: g.items.filter((i) => !query.trim() || matchesQuery(i.name, query)) }))
    .filter((g) => g.items.length > 0);
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={t("label")}
          className={cn(
            "flex h-7 w-full min-w-0 items-center justify-between gap-2 rounded-control border px-2.5 text-label font-normal",
            open ? "border-accent" : "border-strong hover:bg-subtle",
          )}
        >
          <span className={cn("truncate", value ? "text-primary" : "text-tertiary")}>{value?.name ?? t("placeholder")}</span>
          <Icon icon={ArrowDown01Icon} size="sm" className="shrink-0 text-tertiary" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex w-[300px] flex-col gap-1 p-1.5">
        <div className="flex h-8 items-center gap-2 rounded-control border border-strong px-2.5 focus-within:border-accent">
          <Icon icon={Search01Icon} size="sm" className="text-tertiary" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search")}
            aria-label={t("search")}
            className="min-w-0 flex-1 bg-transparent text-body text-primary outline-none placeholder:text-tertiary [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
        <div role="listbox" aria-label={t("label")} className="max-h-[320px] overflow-y-auto">
          {found.length === 0 ? (
            <p className="px-2.5 py-2 text-label font-normal text-tertiary">{t("none")}</p>
          ) : (
            found.map((g) => (
              <div key={g.key} role="group" aria-label={g.label} className="flex flex-col">
                <p className="px-2.5 pt-2 pb-1 text-hint font-medium text-tertiary">{g.label}</p>
                {g.items.map((item) => {
                  const on = item.id === value?.id;
                  return (
                    <button
                      key={`${g.key}-${item.id}`}
                      type="button"
                      role="option"
                      aria-selected={on}
                      onClick={() => {
                        onChange(item);
                        setOpen(false);
                      }}
                      className={cn(
                        "flex h-8 items-center justify-between gap-2 rounded-control px-2.5 text-left text-body hover:bg-accent-subtle",
                        on ? "font-medium text-accent-text" : "text-primary",
                      )}
                    >
                      <span className="truncate">{item.name}</span>
                      {on ? <Icon icon={Tick02Icon} size="sm" className="shrink-0 text-accent-text" /> : null}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

/**
 * Edit home's Report row: the picked report drawn in the picked size, a field to choose the report, the sizes its
 * chart has, and "+". It never turns into "On your home" — another report can always be added.
 */
export const ReportCatalogRow: React.FC<{
  preview: (widget: HomeWidgetDefinition, size: HomeWidgetSize) => React.ReactNode;
  addButton: (label: string, onClick: () => void) => React.ReactNode;
  onAdd: (widget: HomeWidgetDefinition, size: HomeWidgetSize) => void;
}> = ({ preview, addButton, onAdd }) => {
  const t = useTranslations("home");
  const [choice, setChoice] = React.useState<Choice | null>(null);
  const [asked, setAsked] = React.useState<HomeWidgetSize | null>(null);
  const report = useWidgetReport(choice?.id ?? "", Boolean(choice));
  const sizes = reportSizesOf(report.definition, report.result) ?? (["S", "M", "L"] as HomeWidgetSize[]);
  const size = asked && sizes.includes(asked) ? asked : firstReportSize(sizes);
  const widget = React.useMemo(() => (choice ? reportWidgetDefinition(choice.id, size) : null), [choice, size]);
  const name = t("widgets.report.title");

  return (
    <li className="flex items-center gap-4 py-3">
      <span className="flex h-[132px] w-[156px] shrink-0 items-center justify-center overflow-hidden rounded-tint bg-mist" aria-hidden>
        {widget ? preview(widget, size) : null}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="line-clamp-2 text-body leading-[18px] font-medium text-primary">{name}</p>
        <p className="line-clamp-2 text-hint leading-[18px] text-tertiary">{t("widgets.report.description")}</p>
        <ReportPicker value={choice} onChange={setChoice} />
        {choice ? (
          sizes.length > 1 ? (
            <SegmentedControl<HomeWidgetSize>
              aria-label={t("sizes.label", { size: t(`sizes.${size}`) })}
              value={size}
              onChange={setAsked}
              fill={false}
              size="sm"
              options={sizes.map((s) => ({ value: s, label: t(`sizes.${s}`) }))}
            />
          ) : (
            <span className="text-hint leading-5 text-tertiary">{t("sizes.only", { size: sizes[0] })}</span>
          )
        ) : null}
      </div>
      {widget ? addButton(t("edit.add", { name: choice?.name ?? name }), () => onAdd(widget, size)) : null}
    </li>
  );
};
