"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, Cancel01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/desact/command";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { PersonFace } from "@/components/modules/organization/orgChart/components/CardParts";
import { personName } from "@/components/modules/organization/orgChart/components/PersonCard";
import { cn } from "@/lib/cn";
import type { OrgChartUnit } from "@/models/orgChart/OrgChartUnit";
import type { OrgChartUser } from "@/models/orgChart/OrgChartUser";

const tool = "flex h-10 items-center gap-2 rounded-canvas-tool bg-card px-3 text-body font-medium shadow-raised outline-none focus-visible:shadow-focus";

/** "Show a team", and once one is shown, its name with a cross. */
export const TeamPicker: React.FC<{
  teams: OrgChartUnit[];
  shown: OrgChartUnit | null;
  onShow: (id: string | null) => void;
}> = ({ teams, shown, onShow }) => {
  const t = useTranslations("organization.orgChart.team");
  const tCommon = useTranslations("common");
  const [open, setOpen] = React.useState(false);

  if (shown) {
    return (
      <span data-canvas-control className={cn(tool, "border-2 border-accent text-accent-text")}>
        <Icon icon={UserGroupIcon} size="sm" />
        <span className="max-w-60 truncate">{shown.name}</span>
        <button
          type="button"
          aria-label={t("clear")}
          onClick={() => onShow(null)}
          className="relative flex size-4 items-center justify-center rounded-glyph outline-none before:absolute before:-inset-2 focus-visible:shadow-focus"
        >
          <Icon icon={Cancel01Icon} size="sm" />
        </button>
      </span>
    );
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" data-canvas-control className={cn(tool, "border border-divider text-primary hover:bg-subtle")}>
          <Icon icon={UserGroupIcon} size="sm" className="text-secondary" />
          {t("show")}
          <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5 text-tertiary" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-70 p-0" data-canvas-control data-canvas-scroll>
        <Command
          filter={(_id, words, names) => Number(names?.some((name) => name.toLowerCase().includes(words.trim().toLowerCase())))}
        >
          <CommandInput placeholder={t("find")} aria-label={t("find")} />
          <CommandList>
            <CommandEmpty>{tCommon("searchableSelect.empty")}</CommandEmpty>
            {teams.map((team) => (
              <CommandItem
                key={team.id}
                value={team.id}
                keywords={[team.name]}
                onSelect={() => {
                  onShow(team.id);
                  setOpen(false);
                }}
              >
                <span className="min-w-0 flex-1 truncate">{team.name}</span>
                <span className="text-label font-normal text-tertiary tabular-nums">{team.totalPeople}</span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

const FACES = 6;

/** Who the lit people are, and who of them a folded branch hides. */
export const TeamLine: React.FC<{
  team: OrgChartUnit;
  members: OrgChartUser[];
  /** The hidden members, by the person whose branch is folded over them. */
  folded: { under: OrgChartUser; people: OrgChartUser[] }[];
  className?: string;
}> = ({ team, members, folded, className }) => {
  const t = useTranslations("organization.orgChart.team");
  const departments = new Set(members.flatMap((one) => (one.department ? [one.department.id] : []))).size;
  const hidden = folded.reduce((sum, one) => sum + one.people.length, 0);
  const only = folded.length === 1 ? folded[0] : null;

  return (
    <div
      role="status"
      className={cn(
        "flex max-w-[min(736px,calc(100%-3rem))] items-center gap-4 rounded-canvas-bar bg-card px-5 py-2 text-body text-primary shadow-popover",
        className,
      )}
    >
      <span aria-hidden className="flex shrink-0">
        {members.slice(0, FACES).map((one, index) => (
          <PersonFace
            key={one.id}
            name={personName(one)}
            avatarUrl={one.avatarUrl}
            className={cn("size-6 ring-2 ring-card", index > 0 && "-ml-1")}
          />
        ))}
      </span>
      <span>
        {t.rich("line", {
          team: team.name,
          people: members.length,
          departments,
          b: (chunks) => <b className="font-semibold">{chunks}</b>,
        })}
        {hidden > 0 && " "}
        {hidden > 0 &&
          (only && hidden <= 2
            ? t("insideNamed", {
                count: hidden,
                first: personName(only.people[0]),
                second: hidden > 1 ? personName(only.people[1]) : "",
                person: personName(only.under),
              })
            : only
              ? t("insideOne", { count: hidden, person: personName(only.under) })
              : t("insideMany", { count: hidden }))}
      </span>
    </div>
  );
};
