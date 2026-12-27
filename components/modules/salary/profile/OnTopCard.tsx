"use client";

import { useTranslations } from "next-intl";
import { GiftIcon, Home01Icon, MoreHorizontalIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/desact/dropdown-menu";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { TruncatedText } from "@/components/ui/DataTable";
import { cn } from "@/lib/cn";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { isoToDate, useDisplayLanguage } from "@/lib/date";
import type { Money, SalaryExtraDTO } from "@/models/salary";
import { useMoney } from "../hideAmounts";
import { useSalaryDate } from "../lib/useSalaryDate";

/**
 * What one extra shows on the right: its amount and how often ("€150 a quarter"); a percentage, the last amount
 * it paid ("€3,900 last paid · November") or, before it has paid, its yearly estimate at today's salary.
 */
export const extraValue = (extra: SalaryExtraDTO): { money: Money | null; per: "MONTH" | "QUARTER" | "YEAR" | "ONCE" | "lastPaid" } => {
  if (extra.amount !== null && extra.currency) return { money: { amount: extra.amount, currency: extra.currency }, per: extra.frequency };
  if (extra.lastPaid) return { money: { amount: extra.lastPaid.amount, currency: extra.lastPaid.currency }, per: "lastPaid" };
  return { money: extra.yearly, per: "YEAR" };
};

/** A repeating extra that was paid is ended; one never paid, or a one-off, is removed. */
export const endsWhenTaken = (extra: SalaryExtraDTO): boolean => extra.paid && extra.frequency !== "ONCE";

/** The day a repeating extra starts being paid, while it is ahead; a one-off says its date already. */
export const startsOn = (extra: SalaryExtraDTO, today: string): string | null =>
  extra.frequency !== "ONCE" && extra.from.slice(0, 10) > today ? extra.from : null;

/**
 * On top of salary: a card inside the panel — the title, the count, the yearly total per currency and **Add**; one row
 * per extra (icon, name, detail, amount), scrolling inside after five. Hover a row: ⋯ → Edit · Remove, or End for one already paid. A one-off reads
 * "once on {date}": it stays here, its date past or not, until its pay period is closed.
 */
export function OnTopCard({
  extras,
  yearly,
  canEdit,
  canAdd,
  onAdd,
  onEdit,
  onRemove,
  className,
}: {
  extras: SalaryExtraDTO[];
  yearly: Money[];
  canEdit: boolean;
  canAdd: boolean;
  onAdd: () => void;
  onEdit: (extra: SalaryExtraDTO) => void;
  onRemove: (extra: SalaryExtraDTO) => void;
  className?: string;
}) {
  const t = useTranslations("salary");
  const { money } = useMoney();
  const formatDate = useSalaryDate();
  const language = useDisplayLanguage();
  const today = useCompanyToday();
  const monthOf = (iso: string) =>
    new Intl.DateTimeFormat(language, iso.slice(0, 4) === today.slice(0, 4) ? { month: "long" } : { month: "long", year: "numeric" })
      .format(isoToDate(iso));
  return (
    <section aria-label={t("onTop.title")} className={cn("flex flex-col rounded-card bg-card px-4.5 pt-3.5 pb-2.5 shadow-card", className)}>
      <header className="flex h-8 items-center gap-2 max-sm:h-auto max-sm:flex-wrap">
        <h3 className="text-body font-semibold text-primary">{t("onTop.title")}</h3>
        <span className="text-label font-normal text-tertiary tabular-nums">{extras.length}</span>
        <span className="flex-1" />
        {yearly.map((total) => (
          <span key={total.currency} className="text-label font-normal text-tertiary">
            <b className="text-body font-semibold text-primary tabular-nums">{money(total)}</b> {t("per.YEAR")}
          </span>
        ))}
        {canAdd ? (
          <Button type="button" variant="ghost" size="sm" glyph="add" className="text-secondary" onClick={onAdd}>
            {t("onTop.add")}
          </Button>
        ) : null}
      </header>
      <ScrollFade className="mt-1.5 max-h-50">
        {extras.map((extra) => {
          const value = extraValue(extra);
          const from = startsOn(extra, today);
          return (
            <div key={extra.id} className="group/extra flex h-10 items-center gap-2.5 border-t border-divider max-sm:h-auto max-sm:min-h-10 max-sm:flex-wrap max-sm:gap-y-0.5 max-sm:py-2">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-control bg-subtle text-secondary">
                <Icon icon={extra.kind === "BONUS" ? GiftIcon : Home01Icon} size="sm" className="size-3.5" />
              </span>
              <TruncatedText text={extra.name} className="max-w-65 shrink-0 text-body font-medium text-primary" />
              <TruncatedText text={extra.detail ?? ""} className="min-w-0 flex-1 text-label font-normal text-tertiary" />
              <span className="shrink-0 text-right text-body font-semibold text-primary tabular-nums max-sm:order-last max-sm:basis-full max-sm:pl-8.5 max-sm:text-left">
                {money(value.money)}{" "}
                <span className="text-label font-normal text-tertiary">
                  {value.per === "ONCE"
                    ? t("onTop.onceOn", { date: formatDate(extra.from) })
                    : value.per === "lastPaid"
                      ? t("onTop.lastPaid", { month: monthOf(extra.lastPaid!.periodStart) })
                      : t(`per.${value.per}`)}
                  {from ? ` · ${t("onTop.from", { date: formatDate(from) })}` : null}
                </span>
              </span>
              {canEdit ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label={t("onTop.actions", { name: extra.name })}
                      className="flex size-6 shrink-0 items-center justify-center rounded-control text-tertiary opacity-0 outline-none group-hover/extra:opacity-100 hover:bg-mist focus-visible:opacity-100 data-[state=open]:opacity-100 touch:opacity-100"
                    >
                      <Icon icon={MoreHorizontalIcon} size="sm" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => onEdit(extra)}>{t("onTop.edit")}</DropdownMenuItem>
                    <DropdownMenuItem variant="destructive" onSelect={() => onRemove(extra)}>
                      {endsWhenTaken(extra) ? t("onTop.end", { name: extra.name }) : t("onTop.remove")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </div>
          );
        })}
      </ScrollFade>
    </section>
  );
}
