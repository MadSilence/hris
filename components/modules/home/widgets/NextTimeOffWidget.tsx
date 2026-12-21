"use client";

import React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useUserSettings } from "@/components/modules/firstRun/hooks";
import { threeLetterMonths, useDisplayLocale, useShortDates } from "@/lib/date";
import { dayAmountArgs, type TimeOffPolicy } from "@/models/timeOff";
import { useTimeOffPolicies } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { useTimeOffRequestsByUser } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useTimeOffRequestsByUser";
import { useMyPublicHolidays } from "@/components/modules/home/hooks";
import { isoDateInZone } from "@/components/modules/home/utils/zonedTime";
import { useRequestTimeOff } from "@/components/modules/home/components/HomeRequestTimeOff";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  BigNumber,
  WidgetCard,
  WidgetEmpty,
  WidgetError,
  WidgetSkeleton,
} from "@/components/modules/home/components/WidgetCard";
import type { HomeWidgetProps } from "./catalogue";
import { useLeaveRequestHref } from "@/components/modules/timeOff/lib/useLeaveRequestHref";

/** A type's name reads in the countdown only while it is short: "days to your parental leave", not a sentence. */
const MAX_TYPE_NAME = 24;

const daysBetween = (from: string, to: string) =>
  Math.round((new Date(`${to}T12:00:00Z`).getTime() - new Date(`${from}T12:00:00Z`).getTime()) / 86_400_000);

type Next = { kind: "LEAVE" | "HOLIDAY"; start: string; end: string; name: string | null; amount: number | null; inHours?: boolean; href: string };

/** The calendar leaf in the Small widget's top right: the month over the day. */
const CalendarLeaf: React.FC<{ date: string }> = ({ date }) => {
  const locale = useDisplayLocale();
  const d = new Date(`${date}T12:00:00Z`);
  return (
    <span className="flex h-[46px] w-[42px] shrink-0 flex-col items-center overflow-hidden rounded-tint border border-divider bg-card" aria-hidden>
      <span className="w-full bg-accent-subtle text-center text-home-micro text-accent-text">
        {threeLetterMonths(new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(d))}
      </span>
      <span className="text-home-badge-day text-primary">{d.getUTCDate()}</span>
    </span>
  );
};

/**
 * A countdown to the reader's next day off: the next **approved** leave or the next public holiday where they work,
 * whichever comes first.
 */
export const NextTimeOffWidget: React.FC<HomeWidgetProps> = ({ size, preview }) => {
  const t = useTranslations("home");
  const leaveHref = useLeaveRequestHref();
  const tTimeOff = useTranslations("timeOff");
  const dates = useShortDates();
  const locale = useDisplayLocale();
  const { userId } = useCurrentUser();
  const settings = useUserSettings();
  const requests = useTimeOffRequestsByUser({ userId: userId ?? "" });
  const policies = useTimeOffPolicies();
  const holidays = useMyPublicHolidays(userId ?? undefined);
  const requestTimeOff = useRequestTimeOff();
  const title = t("widgets.nextTimeOff.title");

  if (!userId || requests.isLoading || holidays.isLoading) {
    return (
      <WidgetCard title={title} size={size}>
        <WidgetSkeleton number rows={0} />
      </WidgetCard>
    );
  }
  // Without the holidays the countdown would name a later day as the next one off.
  if (requests.error || holidays.error) {
    return (
      <WidgetCard title={title} size={size}>
        <WidgetError
          size={size}
          message={t("card.couldNotLoad", { thing: "timeOff" })}
          onRetry={() => {
            if (requests.error) void requests.refetch();
            if (holidays.error) void holidays.refetch();
          }}
        />
      </WidgetCard>
    );
  }

  const today = isoDateInZone(new Date(), settings.data?.companyTimeZone);
  const policyMap = new Map<string, TimeOffPolicy>((policies.data ?? []).map((p) => [p.id, p]));
  const candidates: Next[] = [
    ...(requests.data ?? [])
      .filter((r) => r.status === "APPROVED" && r.endDate >= today)
      .map((r): Next => ({
        kind: "LEAVE",
        start: r.startDate,
        end: r.endDate,
        // The leave type's name, never the policy's: "days to your vacation".
        name: policyMap.get(r.policyId)?.name ?? policyMap.get(r.policyId)?.leaveTypeName ?? null,
        amount: r.requestedAmount,
        inHours: r.unit === "HOURS",
        href: leaveHref(r.id),
      })),
    ...(holidays.data ?? [])
      .filter((h) => (h.endDate ?? h.holidayDate) >= today)
      .map((h): Next => ({ kind: "HOLIDAY", start: h.holidayDate, end: h.endDate ?? h.holidayDate, name: h.name, amount: null, href: "/calendar" })),
  ].sort((a, b) => a.start.localeCompare(b.start));
  const next = candidates[0];

  if (!next) {
    return (
      <WidgetCard title={title} size={size}>
        <WidgetEmpty
          size={size}
          scene="calendar"
          title={t("nextTimeOff.emptyTitle")}
          line={t("nextTimeOff.emptyLine")}
          action={
            requestTimeOff && size !== "S" ? (
              <Button type="button" variant="secondary" size="md" tabIndex={preview ? -1 : undefined} onClick={requestTimeOff}>
                {t("nextTimeOff.requestTimeOff")}
              </Button>
            ) : undefined
          }
        />
      </WidgetCard>
    );
  }

  const until = daysBetween(today, next.start);
  // Small says "days to vacation", Medium "days to your vacation"; a name too long reads "your time off".
  const type = next.name ? next.name.toLocaleLowerCase(locale) : "";
  const what =
    next.kind === "HOLIDAY"
      ? next.name ?? t("nextTimeOff.yourTimeOff")
      : type && type.length <= MAX_TYPE_NAME
        ? size === "S"
          ? type
          : t("nextTimeOff.yourType", { type })
        : t("nextTimeOff.yourTimeOff");
  const countdown =
    next.start <= today ? (
      <p className="text-home-sentence-l text-primary">{t("nextTimeOff.enjoy")}</p>
    ) : until === 1 ? (
      <p className="text-hero-m text-primary">{t("nextTimeOff.tomorrow")}</p>
    ) : (
      <BigNumber
        size={size === "S" ? "s" : "xxl"}
        value={until}
        word={t("nextTimeOff.daysTo", { count: until, what })}
        wordClassName={size === "S" ? "text-label font-normal" : "font-semibold text-primary"}
        className={size === "S" ? "flex-wrap whitespace-normal" : "flex-col items-start gap-0"}
      />
    );

  if (size === "S") {
    return (
      <WidgetCard title={title} size={size} aside={<CalendarLeaf date={next.start} />}>
        <Link href={next.href} tabIndex={preview ? -1 : undefined} className="mt-auto block min-w-0">
          {countdown}
        </Link>
      </WidgetCard>
    );
  }

  // Leave keeps its weekdays ("Fri 4 – Mon 7 Dec · 2 days"); a holiday is its days and their count ("24–26 Dec · 3 days").
  const holiday = next.kind === "HOLIDAY";
  const span = dates.range(next.start, next.end, { weekday: !holiday, hideYear: true });
  const amount = holiday ? daysBetween(next.start, next.end) + 1 : next.amount;
  // A holiday is Scheduled teal with the calendar icon.
  const chip = "pr-2 pl-1.5 leading-5 font-medium";
  return (
    <WidgetCard
      title={title}
      size={size}
      aside={
        holiday ? (
          <StatusBadge status="scheduled" className={chip} label={t("nextTimeOff.holiday")} />
        ) : (
          <StatusBadge status="approved" className={chip} label={t("nextTimeOff.approved")} />
        )
      }
    >
      <p className="flex items-center gap-1.5 text-label leading-5 font-normal text-secondary">
        <Icon icon={Calendar03Icon} size="sm" className="size-3.5 text-tertiary" />
        {amount !== null ? t("nextTimeOff.span", { dates: span, days: tTimeOff(next.inHours ? "amount.hours" : "amount.days", dayAmountArgs(amount)) }) : span}
      </p>
      <Link href={next.href} tabIndex={preview ? -1 : undefined} className="mt-auto block min-w-0">
        {countdown}
      </Link>
    </WidgetCard>
  );
};
