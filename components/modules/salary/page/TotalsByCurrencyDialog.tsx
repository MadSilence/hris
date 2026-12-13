"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Dialog, DialogContent, DialogDescription } from "@/components/desact/dialog";
import { SearchBox } from "@/components/ui/SearchBox";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { useDisplayLocale } from "@/lib/date";
import { useMoney } from "../hideAmounts";
import { currencyName } from "../components/CurrencyMenu";
import { SalaryDialogHeader } from "../components/SalaryDialogHeader";

const GRID = "minmax(0,1fr) 120px 160px";

/**
 * Totals by currency: every currency with its people and its sum, most people first; a search on top; scrolls
 * with the fade; a currency opens the page filtered to it. Opened from "Show all 30 currencies ›" under the total.
 */
export function TotalsByCurrencyDialog({
  open,
  onOpenChange,
  subtitle,
  rows,
  amountLabel,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subtitle: string;
  rows: { currency: string; people: number; amount: number }[];
  amountLabel: string;
  onPick: (currency: string) => void;
}) {
  const t = useTranslations("salary");
  const locale = useDisplayLocale();
  const { money } = useMoney();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = rows.filter((r) => !q || r.currency.toLowerCase().includes(q) || currencyName(r.currency, locale).toLowerCase().includes(q));

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) setQuery("");
        onOpenChange(next);
      }}
    >
      <DialogContent
        frame="simple"
        className="flex flex-col gap-4"
        // A window to read: focus goes to the window itself, not to its first control, the Hide amounts switch.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement | null)?.focus();
        }}
      >
        <SalaryDialogHeader title={t("page.totalsTitle")} />
        <DialogDescription className="text-label font-normal text-tertiary">{subtitle}</DialogDescription>
        <SearchBox searchIn="currencies" value={query} onChange={setQuery} fullWidth size="md" aria-label={t("currency.search")} />
        <div role="table" className="flex min-h-0 flex-col">
          <div role="row" className="grid h-9 items-center border-b border-divider text-label font-normal text-tertiary" style={{ gridTemplateColumns: GRID }}>
            <span role="columnheader" className="px-2">{t("page.currency")}</span>
            <span role="columnheader" className="px-2 text-right">{t("page.peopleColumn")}</span>
            <span role="columnheader" className="px-2 text-right">{amountLabel}</span>
          </div>
          <ScrollFade className="flex max-h-[min(420px,calc(100vh-20rem))] flex-col">
            {shown.map((r) => (
              <button
                key={r.currency}
                type="button"
                role="row"
                onClick={() => onPick(r.currency)}
                className="grid h-11 shrink-0 items-center rounded-control text-left text-body outline-none hover:bg-subtle focus-visible:bg-subtle"
                style={{ gridTemplateColumns: GRID }}
              >
                <span role="cell" className="flex min-w-0 items-center gap-2.5 px-2">
                  <span className="w-9 shrink-0 font-semibold text-primary">{r.currency}</span>
                  <span className="truncate text-secondary">{currencyName(r.currency, locale)}</span>
                </span>
                <span role="cell" className="px-2 text-right text-secondary tabular-nums">{r.people}</span>
                <span role="cell" className="px-2 text-right font-semibold text-primary tabular-nums">
                  {money({ amount: r.amount, currency: r.currency })}
                </span>
              </button>
            ))}
            {shown.length === 0 ? (
              <p className="px-2 py-4 text-label text-tertiary">{t("currency.nothingFound", { query: query.trim() })}</p>
            ) : null}
          </ScrollFade>
        </div>
      </DialogContent>
    </Dialog>
  );
}
