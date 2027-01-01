"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import type { SalaryChangeKind } from "@/models/salary";
import { useMoney } from "../hideAmounts";
import { TrendArrow } from "./TrendArrow";

const LOOK = {
  /** On the panel's own colour. */
  panel: "h-5.5 px-1.75",
  /** In a list, where the chip needs an edge. */
  row: "h-5.5 px-1.5 ring-1 ring-accent-ring",
  /** Beside the large amounts of the window. */
  window: "h-6 px-2",
} as const;

/** What a change did, beside its amount: "↑ 5%" for a raise or a cut, "New currency", or nothing. */
export function ChangeChip({ kind, percent, look }: { kind: SalaryChangeKind; percent: number | null; look: keyof typeof LOOK }) {
  const t = useTranslations("salary");
  const money = useMoney();
  const moved = percent !== null && (kind === "RAISE" || kind === "CUT");
  if (!moved && kind !== "NEW_CURRENCY") return null;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-pill bg-card text-hint font-semibold text-accent-text", LOOK[look])}>
      {moved ? (
        <>
          <TrendArrow up={kind === "RAISE"} />
          {money.percent(percent)}
        </>
      ) : t("panel.newCurrency")}
    </span>
  );
}
