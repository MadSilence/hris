"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Calendar03Icon, Delete02Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/desact/dropdown-menu";
import { useDateFormatter } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { SalaryExtraDTO, SalaryOverviewDTO } from "@/models/salary";
import { HideAmountsToggle, useMoney } from "../hideAmounts";
import { OnTopCard } from "./OnTopCard";

export type SalaryUnit = "MONTH" | "YEAR" | "HOUR";

/** Which units the switch offers, in its order (SK01, SK14, SK22): Hour only with hourly data, first for an hourly person. */
export const unitsFor = (overview: Pick<SalaryOverviewDTO, "current" | "hourly">, own: boolean): SalaryUnit[] => {
  const hourly = overview.current?.basis === "HOUR";
  if (own && !hourly) return ["MONTH", "YEAR"];
  if (hourly) return ["HOUR", "MONTH", "YEAR"];
  return overview.hourly ? ["MONTH", "YEAR", "HOUR"] : ["MONTH", "YEAR"];
};

type Props = {
  overview: SalaryOverviewDTO;
  own: boolean;
  onChangeSalary: () => void;
  onEditScheduled: () => void;
  onCancelScheduled: () => void;
  onAddExtra: () => void;
  onEditExtra: (extra: SalaryExtraDTO) => void;
  onRemoveExtra: (extra: SalaryExtraDTO) => void;
};

/**
 * The salary panel (SK01, SK07, SK08, SK14, SK18, SK22; `.sj-hero`): accent-subtle, radius 20. Hide amounts on top;
 * Month / Year / Hour; the amount in Inter Tight with "a month"; one line "↑ 10.5% on 1 Apr 2026 · last change", and
 * under it the room always kept for a scheduled change — a pill that opens Edit / Cancel; **Change salary** at the
 * bottom. On its right the On top of salary card, or — with nothing on top — a quiet "Add a bonus or allowance" at the
 * bottom right. On one's own profile only the switch and the amount (SK18).
 */
export function SalaryPanel({
  overview,
  own,
  onChangeSalary,
  onEditScheduled,
  onCancelScheduled,
  onAddExtra,
  onEditExtra,
  onRemoveExtra,
}: Props) {
  const t = useTranslations("salary");
  const formatDate = useDateFormatter();
  const { money, percent } = useMoney();
  const units = unitsFor(overview, own);
  const [unit, setUnit] = useState<SalaryUnit>(units[0]);
  const picked = units.includes(unit) ? unit : units[0];
  const value = picked === "MONTH" ? overview.monthly : picked === "YEAR" ? overview.yearly : overview.hourly;
  const { lastChange, scheduled, canEdit } = overview;
  const full = !own && overview.view === "FULL";
  const extras = overview.extras ?? [];
  const withCard = full && extras.length > 0;

  return (
    <section
      className={cn(
        "relative flex gap-10 rounded-panel bg-accent-subtle px-7 py-6",
        full ? (withCard ? "min-h-88" : "min-h-71") : "",
      )}
    >
      <div className="absolute top-4.5 right-5">
        <HideAmountsToggle />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <UnitSwitch units={units} value={picked} onChange={setUnit} />
        <div className="mt-4.5 flex items-baseline gap-2.5">
          <span className="font-heading text-number font-semibold text-primary tabular-nums">
            {money(value)}
          </span>
          <span className="text-body text-secondary">{t(`per.${picked}`)}</span>
        </div>

        {full ? (
          <div className="mt-5 flex flex-col gap-3">
            {lastChange ? (
              <p className="flex flex-wrap items-center gap-2 text-body text-primary">
                {lastChange.percent !== null && (lastChange.kind === "RAISE" || lastChange.kind === "CUT") ? (
                  <Chip>
                    {lastChange.kind === "RAISE" ? "↑" : "↓"} {percent(lastChange.percent)}
                  </Chip>
                ) : lastChange.kind === "NEW_CURRENCY" ? (
                  <Chip>{t("panel.newCurrency")}</Chip>
                ) : null}
                <span>{t("panel.lastChangeOn", { date: formatDate(lastChange.effectiveFrom) })}</span>
                <span className="text-tertiary">{t("panel.lastChange")}</span>
              </p>
            ) : null}
            {/* The room for a scheduled change is always kept (SK01 → SK07), so the panel does not jump. */}
            <div className="flex min-h-7 flex-wrap items-center gap-2 text-body">
              {scheduled ? (
                <>
                  <ScheduledPill
                    label={t("panel.scheduledOn", {
                      amount: money({ amount: scheduled.amount, currency: scheduled.currency }),
                      date: formatDate(scheduled.effectiveFrom),
                    })}
                    canEdit={canEdit}
                    onEdit={onEditScheduled}
                    onCancel={onCancelScheduled}
                  />
                  <span className="text-tertiary">{t("panel.scheduled")}</span>
                </>
              ) : null}
            </div>
          </div>
        ) : null}

        {full && canEdit ? (
          <div className="mt-auto pt-7">
            <Button type="button" onClick={onChangeSalary}>
              {t("panel.changeSalary")}
            </Button>
          </div>
        ) : null}
      </div>

      {withCard ? (
        <OnTopCard
          className="mt-11 w-153 shrink-0 self-start"
          extras={extras}
          yearly={overview.extrasYearly ?? []}
          canEdit={canEdit}
          onAdd={onAddExtra}
          onEdit={onEditExtra}
          onRemove={onRemoveExtra}
        />
      ) : full && canEdit ? (
        <div className="flex items-end">
          <Button type="button" variant="ghost" glyph="add" className="text-secondary" onClick={onAddExtra}>
            {t("panel.addExtra")}
          </Button>
        </div>
      ) : null}
    </section>
  );
}

const Chip = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex h-5.5 items-center gap-1 rounded-pill bg-card px-1.75 text-hint font-semibold text-accent-text">{children}</span>
);

/** Month / Year / Hour (SK01): a white-glass pill track, the picked one white with a soft shadow. */
function UnitSwitch({ units, value, onChange }: { units: SalaryUnit[]; value: SalaryUnit; onChange: (u: SalaryUnit) => void }) {
  const t = useTranslations("salary");
  return (
    <div role="radiogroup" aria-label={t("panel.unitLabel")} className="inline-flex h-8 gap-0.5 self-start rounded-pill bg-card/65 p-0.75 ring-1 ring-accent-ring/40 ring-inset">
      {units.map((u) => {
        const on = u === value;
        return (
          <button
            key={u}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(u)}
            className={cn(
              "inline-flex items-center rounded-pill px-3 text-label outline-none focus-visible:shadow-focus",
              on ? "bg-card text-primary shadow-raised" : "text-secondary hover:text-primary",
            )}
          >
            {t(`unit.${u}`)}
          </button>
        );
      })}
    </div>
  );
}

/** The scheduled change (SK07, SK08): a white pill with the date icon; with the right, it opens Edit · Cancel. */
function ScheduledPill({ label, canEdit, onEdit, onCancel }: { label: string; canEdit: boolean; onEdit: () => void; onCancel: () => void }) {
  const t = useTranslations("salary");
  const pill = "inline-flex h-7 items-center gap-1.5 rounded-pill bg-card px-2.5 text-body font-medium text-primary";
  if (!canEdit) {
    return (
      <span className={pill}>
        <Icon icon={Calendar03Icon} size="sm" className="size-3.5 text-secondary" />
        {label}
      </span>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label={t("panel.scheduledMenu")} className={cn(pill, "outline-none hover:shadow-card focus-visible:shadow-focus")}>
          <Icon icon={Calendar03Icon} size="sm" className="size-3.5 text-secondary" />
          {label}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={4}>
        <DropdownMenuItem onSelect={onEdit}>
          <Icon icon={PencilEdit02Icon} size="sm" />
          {t("panel.editScheduled")}
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={onCancel}>
          <Icon icon={Delete02Icon} size="sm" />
          {t("panel.cancelScheduled")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
