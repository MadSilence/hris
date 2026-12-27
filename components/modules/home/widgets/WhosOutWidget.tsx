"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { cn } from "@/lib/cn";
import { useDisplayLocale, useShortDates, useTimeFormatter, useWeekStartsOn } from "@/lib/date";
import { leaveClasses } from "@/lib/theme/leave";
import { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import type { WhosOutAudience, WhosOutPerson } from "@/models/home";
import { useWhosOut } from "@/components/modules/home/hooks";
import {
  PersonFace,
  SmallFooter,
  TWO_LINE_ROW,
  WidgetCard,
  WidgetEmpty,
  WidgetError,
  WidgetLink,
  WidgetScroll,
  WidgetSkeleton,
  fullName,
} from "@/components/modules/home/components/WidgetCard";
import type { HomeWidgetProps } from "./catalogue";
import { halfOf, hoursOf } from "@/components/modules/timeOff/lib/dayParts";
import { clockOfHour, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import { calendarPersonHref } from "@/components/modules/calendar/lib/calendarUrlState";
import { givenName } from "@/models/user/personName";

const PENDING = new Set(["PENDING", "CANCELLATION_PENDING"]);
const AUDIENCE_KEY = "home.whosOut.audience";

/**
 * My team / Everyone, remembered per person in this browser; Small follows the last choice made in Medium or Large.
 * Storage can be missing or refuse — then it is just not remembered.
 */
const useAudience = (): [WhosOutAudience, (next: WhosOutAudience) => void] => {
  const [audience, setAudience] = useState<WhosOutAudience>("TEAM");
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(AUDIENCE_KEY);
      if (stored === "TEAM" || stored === "EVERYONE") setAudience(stored);
    } catch {
      // not remembered
    }
  }, []);
  const choose = (next: WhosOutAudience) => {
    setAudience(next);
    try {
      window.localStorage.setItem(AUDIENCE_KEY, next);
    } catch {
      // not remembered
    }
  };
  return [audience, choose];
};

const addDays = (iso: string, days: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
/**
 * The five days the lanes draw: the first five of the company's week that holds `iso`, from its first day
 * (0 = Sunday … 6 = Saturday; Monday unless the company says otherwise).
 */
const workWeek = (iso: string, weekStartsOn: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  const first = addDays(iso, -((d.getUTCDay() - weekStartsOn + 7) % 7));
  return [0, 1, 2, 3, 4].map((i) => addDays(first, i));
};

/**
 * A day off that is only today reads "today" — judged on the leave's own first and last working days, not the ones
 * cut to the card's window: out Thursday and Friday still reads "back Mon" on Thursday.
 */
export const isOnlyToday = (person: WhosOutPerson, today: string): boolean =>
  person.firstDay === today && (person.lastDay === undefined ? person.endDate : person.lastDay) === today;

// The policy's own name; the leave type where the policy is not disclosed.
const typeOf = (person: WhosOutPerson, away: string) => person.policyName ?? person.leaveTypeName ?? away;

/**
 * The part of the day a one-day row is away for ("Anna · first half"). The server cuts the parts to the row, so one day
 * with a part is exactly that part off.
 */
export const rowHalf = (person: Pick<WhosOutPerson, "startDate" | "endDate" | "startPart" | "endPart" | "fromHour" | "toHour">) =>
  person.startDate !== person.endDate
    ? undefined
    : hoursOf(person)
      ? TimeOffDayPart.Hours
      : halfOf(person.startPart) ?? halfOf(person.endPart);

/** One leave's key: a person may have two leaves starting on one day, a waiting one over an approved one. */
export const leaveKey = (person: WhosOutPerson): string =>
  person.requestId ?? [person.userId, person.startDate, person.endDate, person.startPart, person.status].join("-");

/** The row as a span, with its halves, for the dates written beside it. */
const rowSpan = (person: WhosOutPerson) => ({
  start: person.startDate,
  end: person.endDate,
  startPart: person.startPart,
  endPart: person.endPart,
  fromHour: person.fromHour,
  toHour: person.toHour,
});

/** Whether the leave goes on after the week, from its own last working day: the server cuts `endDate` to the window. */
export const runsPastWeek = (person: Pick<WhosOutPerson, "endDate" | "lastDay">, friday: string): boolean =>
  (person.lastDay ?? person.endDate) > friday;

/**
 * Lanes for the week: people whose days do not overlap share a row — each person goes into the first row whose
 * last bar ends before theirs starts, in the order they start.
 */
export const packLanes = <T extends { first: number; last: number }>(bars: T[]): T[][] => {
  const rows: T[][] = [];
  for (const bar of [...bars].sort((a, b) => a.first - b.first)) {
    const row = rows.find((r) => r[r.length - 1].last < bar.first);
    if (row) row.push(bar);
    else rows.push([bar]);
  }
  return rows;
};

/** A face on a bar, its initials in the bar's own ink. */
const LaneFace: React.FC<{ name: string; avatarUrl: string | null; ink: string }> = ({ name, avatarUrl, ink }) => (
  <Avatar className="size-[26px]">
    {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
    <AvatarFallback name={name} className={cn("bg-card text-avatar-xs", ink)}>
      {initialsOf(name)}
    </AvatarFallback>
  </Avatar>
);

const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("") || "?";

/**
 * Who is away: today as a count (Small) or a list (Medium), the week as lanes (Large). What is said about the leave is
 * the server's disclosure rule — a type the reader may not know arrives without a name and reads "Away".
 */
export const WhosOutWidget: React.FC<HomeWidgetProps> = ({ size, preview }) => {
  const t = useTranslations("home");
  const dates = useShortDates();
  const times = useTimeFormatter();
  const spanText = useLeaveSpanText();
  const locale = useDisplayLocale();
  const [chosenAudience, setAudience] = useAudience();
  const weekStartsOn = useWeekStartsOn();
  const range = size === "L" ? "WEEK" : "TODAY";
  const chosen = useWhosOut(range, chosenAudience);
  // Somebody in no team, no department and with nobody reporting to them has no "my team": everyone, and no switch.
  // Read from the chosen audience's answer alone: two cached answers can disagree, and following whichever is shown
  // would flip between them without end.
  const noTeam = chosen.data?.hasTeam === false;
  const audience: WhosOutAudience = noTeam ? "EVERYONE" : chosenAudience;
  const everyone = useWhosOut(range, "EVERYONE", noTeam);
  const query = noTeam ? everyone : chosen;
  const title = t("widgets.whosOut.title");
  const away = t("whosOut.away");
  const calendarLink = <WidgetLink href="/calendar">{t("whosOut.calendar")}</WidgetLink>;
  const scope = noTeam ? null : (
    <SegmentedControl<WhosOutAudience>
      aria-label={t("whosOut.whose")}
      value={audience}
      onChange={setAudience}
      fill={false}
      size="sm"
      options={[
        { value: "TEAM", label: t("whosOut.myTeam") },
        { value: "EVERYONE", label: t("whosOut.everyone") },
      ]}
    />
  );

  if (query.isLoading) {
    return (
      <WidgetCard title={title} size={size}>
        <WidgetSkeleton number={size === "S"} rows={size === "S" ? 0 : 3} />
      </WidgetCard>
    );
  }
  if (query.error || !query.data) {
    return (
      <WidgetCard title={title} size={size}>
        <WidgetError size={size} message={t("card.couldNotLoad", { thing: "whosOut" })} onRetry={() => void query.refetch()} />
      </WidgetCard>
    );
  }

  const data = query.data;
  const today = data.from;
  const people = data.people;
  // "back" is the person's next working day, from the server; this week's day by its weekday ("back Thu"), a later
  // one by its date ("back 4 Jan"). A day off that is only today reads "today".
  const awayHours = (person: WhosOutPerson) => {
    const hours = hoursOf(person);
    return {
      from: hours ? times.ofDay(clockOfHour(hours.fromHour)) : "",
      to: hours ? times.ofDay(clockOfHour(hours.toHour)) : "",
    };
  };
  const typeLine = (person: WhosOutPerson) => {
    const part = rowHalf(person);
    return part ? t("whosOut.typeHalf", { type: typeOf(person, away), part, ...awayHours(person) }) : typeOf(person, away);
  };
  const back = (person: WhosOutPerson) => dates.day(person.backOn ?? addDays(person.endDate, 1), { lowercase: true, hideYear: true });
  const returns = (person: WhosOutPerson) =>
    isOnlyToday(person, today) ? t("whosOut.onlyToday") : t("whosOut.back", { date: back(person) });
  const empty = (
    <WidgetEmpty
      size={size}
      scene="people-s"
      title={t("whosOut.emptyTitle")}
      line={audience === "TEAM" ? t("whosOut.emptyLine") : t("whosOut.emptyLineEveryone")}
    />
  );

  if (size === "S") {
    const outToday = people.filter((p) => p.startDate <= today && p.endDate >= today);
    return (
      <WidgetCard title={title} size={size} aside={<span className="text-hint leading-5 text-tertiary">{audience === "TEAM" ? t("whosOut.myTeam") : t("whosOut.everyone")}</span>}>
        <SmallFooter
          value={outToday.length}
          word={t("whosOut.outToday", { count: outToday.length })}
          aside={
            outToday.length > 0 && (
              <span className="flex -space-x-2">
                {outToday.slice(0, 3).map((p) => {
                  const name = fullName(p) || t("card.unnamed");
                  return <PersonFace key={leaveKey(p)} name={name} avatarUrl={p.avatarUrl} detail={typeOf(p, away)} size={28} />;
                })}
              </span>
            )
          }
        />
      </WidgetCard>
    );
  }

  if (size === "M") {
    return (
      <WidgetCard title={title} size={size} aside={calendarLink}>
        {scope && <div className="self-start">{scope}</div>}
        {people.length === 0 ? (
          empty
        ) : (
          <WidgetScroll>
            <ul className="flex flex-col divide-y divide-divider">
              {people.map((p) => {
                const name = fullName(p) || t("card.unnamed");
                return (
                  <li key={leaveKey(p)}>
                    <Link
                      href={calendarPersonHref(p.userId)}
                      tabIndex={preview ? -1 : undefined}
                      className={TWO_LINE_ROW.row}
                    >
                      <PersonFace name={name} avatarUrl={p.avatarUrl} size={28} />
                      <span className="min-w-0 flex-1">
                        <span className={TWO_LINE_ROW.name}>{name}</span>
                        <span className={TWO_LINE_ROW.line}>{typeLine(p)}</span>
                      </span>
                      <span className="shrink-0 text-hint leading-5 text-tertiary">{returns(p)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </WidgetScroll>
        )}
      </WidgetCard>
    );
  }

  const week = workWeek(today, weekStartsOn);
  const friday = week[4];
  const weekday = (iso: string) => new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
  const lanes = packLanes(
    people
      .filter((p) => p.endDate >= week[0] && p.startDate <= friday)
      .map((p) => {
        const first = Math.max(0, week.findIndex((d) => d >= p.startDate));
        const runsOff = runsPastWeek(p, friday);
        const last = runsOff ? 4 : Math.max(first, week.filter((d) => d <= p.endDate).length - 1);
        return { p, first, last, runsOff };
      }),
  );
  // Upcoming fills the free space only when few people are out this week.
  const upcoming = lanes.length <= 2 ? data.upcoming ?? [] : [];

  return (
    <WidgetCard title={title} size={size} aside={<span className="flex items-center gap-3">{scope}{calendarLink}</span>}>
      <div className="grid grid-cols-5 gap-1 text-center">
        {week.map((day) => (
          <span key={day} className={cn("flex flex-col gap-1 text-hint", day === today ? "font-semibold text-accent-text" : "text-tertiary")}>
            <span>{weekday(day)}</span>
            <span className="text-home-day">{Number(day.slice(8))}</span>
          </span>
        ))}
      </div>
      {lanes.length === 0 && upcoming.length === 0 ? (
        <p className="py-6 text-center text-body text-tertiary">{t("whosOut.noLeave")}</p>
      ) : (
        <WidgetScroll>
          <ul className="flex flex-col gap-2">
            {lanes.map((row) => (
              <li key={row.map(({ p }) => leaveKey(p)).join("|")} className="grid grid-cols-5 gap-1">
                {row.map(({ p, first, last: lastIndex, runsOff }) => {
              const name = fullName(p) || t("card.unnamed");
              const color = leaveClasses(p.policyColor);
              const pending = PENDING.has(p.status);
              const oneDay = first === lastIndex && !runsOff;
              return (
                  <Tooltip key={leaveKey(p)}>
                    <TooltipTrigger asChild>
                      <Link
                        href={calendarPersonHref(p.userId)}
                        tabIndex={preview ? -1 : undefined}
                        style={{ gridColumn: `${first + 1} / ${lastIndex + 2}` }}
                        className={cn(
                          "flex h-8 min-w-0 items-center gap-1.5 px-[3px] text-label leading-5",
                          runsOff ? "rounded-l-pill" : "rounded-pill",
                          pending ? color.pending : color.approved,
                          runsOff && "[mask-image:linear-gradient(to_right,black_80%,transparent)]",
                        )}
                      >
                        <LaneFace name={name} avatarUrl={p.avatarUrl} ink={color.text} />
                        <span className="truncate pr-2">
                          {oneDay
                            ? rowHalf(p)
                              ? t("whosOut.laneHalf", { name: givenName(p) || name, part: rowHalf(p) ?? "", ...awayHours(p) })
                              : (givenName(p) || name)
                            : t("whosOut.lane", {
                                name: givenName(p) || name,
                                type: typeOf(p, away).toLocaleLowerCase(locale),
                                runsOff: runsOff ? "yes" : "no",
                                back: back(p),
                              })}
                          {runsOff ? (
                            <Icon icon={ArrowRight02Icon} size="sm" className="ml-1 inline-block size-3.5 align-middle" />
                          ) : null}
                        </span>
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent title={name}>
                      {t("whosOut.tooltip", { type: typeOf(p, away), dates: spanText(rowSpan(p), { weekday: true, hideYear: true }) })}
                    </TooltipContent>
                  </Tooltip>
              );
                })}
              </li>
            ))}
          </ul>
          {lanes.length <= 2 && (
          <div className="mt-4 flex flex-col gap-2 border-t border-divider pt-3">
            <p className="text-hint font-medium text-tertiary">{t("whosOut.upcoming")}</p>
            {upcoming.length === 0 ? (
              <p className="text-label font-normal text-tertiary">{t("whosOut.noLeave")}</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {upcoming.map((p) => {
                  const name = fullName(p) || t("card.unnamed");
                  return (
                    <li key={leaveKey(p)}>
                      {/* A person opens the calendar on them, not their profile. */}
                      <Link
                        href={calendarPersonHref(p.userId)}
                        tabIndex={preview ? -1 : undefined}
                        className="flex min-w-0 items-center gap-2 rounded-control text-label font-normal hover:bg-row-hover"
                      >
                        <PersonFace name={name} avatarUrl={p.avatarUrl} size={24} />
                        <span className="shrink-0 font-medium text-primary">{givenName(p) || name}</span>
                        <span className="min-w-0 truncate text-tertiary">{typeOf(p, away).toLocaleLowerCase()}</span>
                        <span className="ml-auto shrink-0 text-secondary">{spanText(rowSpan(p), { weekday: true, hideYear: true })}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          )}
        </WidgetScroll>
      )}
    </WidgetCard>
  );
};
