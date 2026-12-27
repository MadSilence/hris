"use client";

import { type FC, useId, useState } from "react";
import { useTranslations } from "next-intl";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useTimeOffOverlaps } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useTimeOffOverlaps";
import { useShortDates } from "@/lib/date";
import { displayName, initialsOf } from "@/models/user/personName";

type Group = "team" | "department";

type Props = {
  userId: string;
  startDate: string;
  endDate: string;
  /** Asked for somebody else, whose manager is not "yours". */
  forOther?: boolean;
};

/** Who else is off on the picked days. Nothing at all while nobody is. */
export const AlsoOff: FC<Props> = ({ userId, startDate, endDate, forOther }) => {
  const t = useTranslations("leave.request.alsoOff");
  const shortDates = useShortDates();
  const titleId = useId();
  const [chosen, setChosen] = useState<Group | null>(null);
  // The department's list holds the team and the manager too, so one read serves both sides of the switch.
  const { data: away = [] } = useTimeOffOverlaps(userId, startDate, endDate, true);
  if (away.length === 0) return null;

  const team = away.filter((one) => one.teammate || one.manager);
  const group = chosen ?? (team.length > 0 ? "team" : "department");
  const shown = group === "team" ? team : away;

  return (
    <section aria-labelledby={titleId} className="mt-3 rounded-tint bg-mist px-4 pt-3 pb-1.5">
      <div className="flex items-center justify-between gap-2">
        <h3 id={titleId} className="min-w-0 text-body font-normal text-primary">{t("title")}</h3>
        <SegmentedControl<Group>
          size="group"
          fill={false}
          className="shrink-0"
          aria-labelledby={titleId}
          options={[{ value: "team", label: t("team") }, { value: "department", label: t("department") }]}
          value={group}
          onChange={setChosen}
        />
      </div>
      {shown.length === 0 ? (
        <p className="py-1.5 text-label font-normal text-tertiary">{t("nobodyInTeam")}</p>
      ) : (
        <ul className="max-h-40 overflow-y-auto">
          {shown.map((one) => {
            const name = displayName(one);
            const beside = one.manager ? t("manager", { whose: forOther ? "their" : "your" }) : one.teamName;
            return (
              <li key={`${one.userId}-${one.startDate}`} className="flex h-8 items-center gap-2.5 text-label">
                <Avatar className="size-6">
                  {one.avatarUrl ? <AvatarImage src={one.avatarUrl} alt="" /> : null}
                  <AvatarFallback name={name}>{initialsOf(name)}</AvatarFallback>
                </Avatar>
                <span className="min-w-0 truncate font-medium text-primary">{name}</span>
                {beside ? <span className="min-w-0 truncate font-normal text-tertiary">{beside}</span> : null}
                <span className="ml-auto shrink-0 font-normal text-tertiary">
                  {shortDates.range(one.startDate, one.endDate, { hideYear: true })}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
