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
import type { Money, SalaryExtraDTO } from "@/models/salary";
import { useMoney } from "../hideAmounts";

/**
 * What one extra shows on the right (SK01): its amount and how often ("€150 a quarter"); a percentage, the last amount
 * it paid ("€3,900 last year") or, before it has paid, its yearly estimate at today's salary.
 */
export const extraValue = (extra: SalaryExtraDTO): { money: Money | null; per: "MONTH" | "QUARTER" | "YEAR" | "ONCE" | "lastYear" } => {
  if (extra.amount !== null && extra.currency) return { money: { amount: extra.amount, currency: extra.currency }, per: extra.frequency };
  if (extra.lastPaid) return { money: { amount: extra.lastPaid.amount, currency: extra.lastPaid.currency }, per: "lastYear" };
  return { money: extra.yearly, per: "YEAR" };
};

/**
 * On top of salary (SK01, SK11, SK21; `.sj-ext`): a white card inside the panel. The header — the title, the count, the
 * yearly total per currency ("€8,020 a year") and **Add**; one 40-high row per extra — the kind's icon, the name (cut
 * at 260), the detail (takes the rest, cut too; both whole in the light tooltip), the amount; after five rows it
 * scrolls inside with the fade. Hover a row: ⋯ → Edit · Remove.
 */
export function OnTopCard({
  extras,
  yearly,
  canEdit,
  onAdd,
  onEdit,
  onRemove,
  className,
}: {
  extras: SalaryExtraDTO[];
  yearly: Money[];
  canEdit: boolean;
  onAdd: () => void;
  onEdit: (extra: SalaryExtraDTO) => void;
  onRemove: (extra: SalaryExtraDTO) => void;
  className?: string;
}) {
  const t = useTranslations("salary");
  const { money } = useMoney();
  return (
    <section aria-label={t("onTop.title")} className={cn("flex flex-col rounded-card bg-card px-4.5 pt-3.5 pb-2.5 shadow-card", className)}>
      <header className="flex h-8 items-center gap-2">
        <h3 className="text-body font-semibold text-primary">{t("onTop.title")}</h3>
        <span className="text-label font-normal text-tertiary tabular-nums">{extras.length}</span>
        <span className="flex-1" />
        {yearly.map((total) => (
          <span key={total.currency} className="text-label font-normal text-tertiary">
            <b className="text-body font-semibold text-primary tabular-nums">{money(total)}</b> {t("per.YEAR")}
          </span>
        ))}
        {canEdit ? (
          <Button type="button" variant="ghost" size="sm" glyph="add" className="text-secondary" onClick={onAdd}>
            {t("onTop.add")}
          </Button>
        ) : null}
      </header>
      <ScrollFade className="mt-1.5 max-h-50">
        {extras.map((extra) => {
          const value = extraValue(extra);
          return (
            <div key={extra.id} className="group/extra flex h-10 items-center gap-2.5 border-t border-divider">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-control bg-subtle text-secondary">
                <Icon icon={extra.kind === "BONUS" ? GiftIcon : Home01Icon} size="sm" className="size-3.5" />
              </span>
              <TruncatedText text={extra.name} className="max-w-65 shrink-0 text-body font-medium text-primary" />
              <TruncatedText text={extra.detail ?? ""} className="min-w-0 flex-1 text-label font-normal text-tertiary" />
              <span className="shrink-0 text-right text-body font-semibold text-primary tabular-nums">
                {money(value.money)}{" "}
                <span className="text-label font-normal text-tertiary">{t(`per.${value.per}`)}</span>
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
                      {t("onTop.remove")}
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
