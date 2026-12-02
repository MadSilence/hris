"use client";

import { useTranslations } from "next-intl";
import { ArrowDown01Icon, Cancel01Icon, Layers01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { DropdownMenu, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { ChoiceMenuContent } from "@/components/desact/choice-menu";
import { groupingLabel, type PeopleGrouping } from "./grouping";

/**
 * Group (the calendar's N06c, N07; People's H04–H06). Ungrouped: a ghost **Group ▾**. Grouped: a picked pill —
 * accent-subtle, a 1 px accent ring, 32 high — "Group:" and the dimension in accent with ▾ (the menu), a short divider
 * and × (ungroups). The menu opens right under it, right edges aligned, 220 wide: "Group by" over None · Department ·
 * Team · Office, the picked one in accent with a tick. One dimension at a time, offered only where the reader could
 * filter by it. Off by default (PM3).
 */
export function GroupControl<G extends string = PeopleGrouping>({
  grouping,
  options,
  onChange,
  labelOf,
}: {
  grouping: G | null;
  options: G[];
  onChange: (next: G | null) => void;
  /**
   * The name of a dimension the common ones do not cover — the Salary page's Currency (salary-page SL07). Unset, every
   * option is one of the people dimensions.
   */
  labelOf?: (option: G) => string;
}) {
  const t = useTranslations("common");
  const label = (option: G) => (labelOf ? labelOf(option) : groupingLabel(t, option as unknown as PeopleGrouping));
  const menu = (
    <ChoiceMenuContent
      align="end"
      className="w-55"
      label={t("grouping.groupBy")}
      options={([null, ...options] as (G | null)[]).map((option) => ({
        value: option,
        label: option ? label(option) : t("values.none"),
      }))}
      value={grouping}
      onChange={onChange}
    />
  );

  if (grouping === null) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" className="text-secondary">
            <Icon icon={Layers01Icon} size="sm" />
            {t("grouping.group")}
            <Icon icon={ArrowDown01Icon} size="sm" />
          </Button>
        </DropdownMenuTrigger>
        {menu}
      </DropdownMenu>
    );
  }

  return (
    <span className="inline-flex h-8 items-center gap-1.5 rounded-pill bg-accent-subtle px-3 ring-1 ring-accent-ring">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" className="inline-flex items-center gap-1.5 text-label outline-none focus-visible:underline">
            <Icon icon={Layers01Icon} size="sm" className="size-3.5 text-accent-text" />
            <span className="font-normal text-secondary">{t("grouping.groupPicked")}</span>
            <span className="font-medium text-accent-text">{label(grouping)}</span>
            <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5 text-accent-text" />
          </button>
        </DropdownMenuTrigger>
        {menu}
      </DropdownMenu>
      <span aria-hidden className="h-3.5 w-px bg-accent-ring" />
      <button
        type="button"
        aria-label={t("grouping.ungroup")}
        onClick={() => onChange(null)}
        className="flex rounded-pill text-accent-text outline-none focus-visible:shadow-focus"
      >
        <Icon icon={Cancel01Icon} size="sm" className="size-3.5" />
      </button>
    </span>
  );
}
