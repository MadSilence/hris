"use client";

import { useTranslations } from "next-intl";
import { Alert02Icon, SquareLock02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useShortDates } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { BusySpell } from "./lib/busyDays";

/** Why the picked days cannot be asked for, or what whoever approves will see about them. */
export const BusyDaysNote = ({ spell, approverName, forDecider = false }: {
  spell: BusySpell;
  approverName?: string;
  /** Read by whoever answers the request: which busy time it is, with nothing to pick or ask. */
  forDecider?: boolean;
}) => {
  const t = useTranslations("leave.request.busy");
  const shortDates = useShortDates();
  const dates = spell.spans.map((s) => shortDates.range(s.start, s.end, { hideYear: true })).join(", ");
  const kind = spell.closed ? "closed" : "full";
  const args = { dates, count: spell.away, group: spell.group ?? "", inGroup: spell.group ? "yes" : "no" };
  return (
    <div
      role="status"
      className={cn(
        "mt-3 flex items-start gap-2.5 rounded-tint px-4 py-3 text-label font-normal text-secondary",
        spell.stops ? "bg-mist" : "bg-status-pending-bg",
      )}
    >
      <Icon
        icon={spell.stops ? SquareLock02Icon : Alert02Icon}
        size="sm"
        className={cn("mt-px shrink-0", spell.stops ? "text-secondary" : "text-status-pending-icon")}
      />
      <p className="min-w-0">
        <strong className="font-semibold text-primary">
          {(spell.stops && !forDecider) || !spell.closed ? t(kind, args) : t("closedWarn", args)}
        </strong>{" "}
        {forDecider ? spell.name : spell.stops ? t("pickOther", { name: spell.name }) : t("canAsk", { name: approverName ?? "", known: approverName ? "yes" : "no" })}
        {spell.note ? <span className="mt-1 block break-words">{spell.note}</span> : null}
      </p>
    </div>
  );
};
