"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { SearchBox } from "@/components/ui/SearchBox";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { viewPillClass } from "@/components/ui/SavedViews";
import { cn } from "@/lib/cn";
import { useDisplayLocale } from "@/lib/date";
import { currencyName } from "./CurrencyMenu";

export type CurrencyCount = { currency: string; people: number };

/**
 * The pills count the whole list, not what a search left: while a term is in the box they keep the counts of the
 * last answer without one, so a search that finds nobody does not turn them into "All 0".
 */
export const useWholeListCounts = (counts: CurrencyCount[] | undefined, searching: boolean): CurrencyCount[] | undefined => {
  const [whole, setWhole] = useState<CurrencyCount[] | undefined>(undefined);
  useEffect(() => {
    if (!searching && counts) setWhole(counts);
  }, [searching, counts]);
  return searching && whole ? whole : counts;
};

/** How many currencies stand as pills before "N more ▾" (All, the three with the most people). */
export const PILLS_SHOWN = 3;

/** Most people first, then by code — the order of the pills, the totals and the window. */
export const byPeople = <T extends CurrencyCount>(list: T[]): T[] =>
  [...list].sort((a, b) => b.people - a.people || a.currency.localeCompare(b.currency));

/**
 * The currency switch of the Salary page: the People views pills used as a switch — counts only, no
 * saving, no moving. All first, then the three currencies with the most people, then "N more ▾", a searchable menu of
 * the rest. A currency picked from the menu stands in the row as a fourth pill while it is picked.
 */
export function CurrencyPills({
  counts,
  value,
  onChange,
}: {
  counts: CurrencyCount[];
  /** Null is All. */
  value: string | null;
  onChange: (currency: string | null) => void;
}) {
  const t = useTranslations("salary");
  const locale = useDisplayLocale();
  const [moreOpen, setMoreOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ordered = useMemo(() => byPeople(counts), [counts]);
  const all = ordered.reduce((sum, c) => sum + c.people, 0);
  const head = ordered.slice(0, PILLS_SHOWN);
  const rest = ordered.slice(PILLS_SHOWN);
  const promoted = value && rest.some((c) => c.currency === value) ? rest.find((c) => c.currency === value) : undefined;
  const q = query.trim().toLowerCase();
  const restShown = rest.filter(
    (c) => !q || c.currency.toLowerCase().includes(q) || currencyName(c.currency, locale).toLowerCase().includes(q),
  );

  const pill = (key: string, label: string, count: number, on: boolean, pick: () => void) => (
    <button key={key} type="button" aria-pressed={on} onClick={pick} className={viewPillClass(on)}>
      {label}
      <span className={cn("font-normal tabular-nums", on ? "text-accent-text" : "text-tertiary")}>{count}</span>
    </button>
  );

  return (
    <div role="group" aria-label={t("page.currencies")} className="flex min-w-0 flex-wrap items-center gap-1">
      {pill("__all__", t("page.all"), all, value === null, () => onChange(null))}
      {head.map((c) => pill(c.currency, c.currency, c.people, value === c.currency, () => onChange(c.currency)))}
      {promoted ? pill(promoted.currency, promoted.currency, promoted.people, true, () => onChange(promoted.currency)) : null}
      {rest.length > 0 ? (
        <Popover
          open={moreOpen}
          onOpenChange={(open) => {
            if (open) setQuery("");
            setMoreOpen(open);
          }}
        >
          <PopoverTrigger asChild>
            <button type="button" aria-expanded={moreOpen} className={cn(viewPillClass(false), "bg-divider")}>
              {t("page.more", { count: rest.length })}
              <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5 text-tertiary" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="flex w-65 flex-col gap-1 p-1.5">
            <SearchBox searchIn="currencies" value={query} onChange={setQuery} fullWidth aria-label={t("currency.search")} />
            <ScrollFade className="flex max-h-64 flex-col gap-0.5">
              {restShown.map((c) => {
                const on = c.currency === value;
                return (
                  <button
                    key={c.currency}
                    type="button"
                    onClick={() => {
                      onChange(c.currency);
                      setMoreOpen(false);
                    }}
                    className="flex h-8 shrink-0 items-center gap-2.5 rounded-control px-2.5 text-left text-body outline-none hover:bg-accent-subtle focus-visible:bg-accent-subtle"
                  >
                    <span className={cn("w-9 shrink-0 font-semibold", on ? "text-accent-text" : "text-primary")}>{c.currency}</span>
                    <span className="min-w-0 flex-1 truncate text-secondary">{currencyName(c.currency, locale)}</span>
                    <span className="text-label font-normal text-tertiary tabular-nums">{c.people}</span>
                    {on ? <Icon icon={Tick02Icon} size="sm" className="text-accent-text" /> : null}
                  </button>
                );
              })}
              {restShown.length === 0 ? (
                <p className="px-2.5 py-2 text-label text-tertiary">{t("currency.nothingFound", { query: query.trim() })}</p>
              ) : null}
            </ScrollFade>
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  );
}
