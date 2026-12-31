"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { ButtonCombobox } from "@/components/ui/Combobox";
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
 * saving, no moving. All first, then the three currencies with the most people, then "N more ▾", which
 * turns into a search over the rest. A currency picked from the menu stands in the row as a fourth pill while it is picked.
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
        <ButtonCombobox
          open={moreOpen}
          onOpenChange={setMoreOpen}
          onQueryChange={setQuery}
          value={value}
          onPick={(currency) => {
            onChange(currency);
            setMoreOpen(false);
          }}
          options={restShown.map((c) => ({
            value: c.currency,
            label: c.currency,
            chip: (
              <>
                <span className={cn("w-9 shrink-0 font-semibold", c.currency === value && "text-accent-text")}>{c.currency}</span>
                <span className="min-w-0 flex-1 truncate text-secondary">{currencyName(c.currency, locale)}</span>
              </>
            ),
            trailing: <span className="text-label font-normal text-tertiary tabular-nums">{c.people}</span>,
          }))}
          emptyLabel={t("currency.nothingFound", { query: query.trim() })}
          findLabel={t("currency.search")}
          className="h-8 w-65"
          renderButton={(trigger) => (
            <button type="button" className={cn(viewPillClass(false), "bg-divider")} {...trigger}>
              {t("page.more", { count: rest.length })}
              <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5 text-tertiary" />
            </button>
          )}
        />
      ) : null}
    </div>
  );
}
