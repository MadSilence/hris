"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CheckmarkCircle02Icon, HourglassIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { useCanAccess } from "@/components/auth/useAccess";
import { AssignTimeOffPolicyModal } from "@/components/modules/calendar/components/UserTimeOffBalances/AssignTimeOffPolicyModal";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useUserSettings } from "@/components/modules/firstRun/hooks";
import { cn } from "@/lib/cn";
import { useShortDates } from "@/lib/date";
import {
  useDayAmount,
  TimeOffPolicyStatus,
  TimeOffPolicyUnit,
  type EmployeeTimeOffBalance,
  type TimeOffPolicy,
  type TimeOffRequest,
} from "@/models/timeOff";
import { useEmployeeTimeOffBalancesByUser } from "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser";
import { useTimeOffPolicies } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { useTimeOffRequestsByUser } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useTimeOffRequestsByUser";
import { isoDateInZone } from "@/components/modules/home/utils/zonedTime";
import { useRequestTimeOff } from "@/components/modules/home/components/HomeRequestTimeOff";
import {
  BigNumber,
  WidgetCard,
  WidgetEmpty,
  WidgetError,
  WidgetLink,
  WidgetSkeleton,
} from "@/components/modules/home/components/WidgetCard";
import type { HomeWidgetProps } from "./catalogue";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import { hasPart } from "@/components/modules/timeOff/lib/dayParts";
import { useLeaveRequestHref } from "@/components/modules/timeOff/lib/useLeaveRequestHref";

const HOLDING = new Set(["APPROVED", "PENDING", "CANCELLATION_PENDING"]);

/** The balance a policy is spending today: the period that holds today, or else the latest one. */
export const currentBalances = (balances: EmployeeTimeOffBalance[], today: string): EmployeeTimeOffBalance[] => {
  const byPolicy = new Map<string, EmployeeTimeOffBalance>();
  for (const balance of balances) {
    const holds = (b: EmployeeTimeOffBalance) => b.periodStart <= today && (b.periodEnd === null || b.periodEnd >= today);
    const kept = byPolicy.get(balance.policyId);
    if (!kept || (holds(balance) && !holds(kept)) || (!holds(kept) && !holds(balance) && balance.periodStart > kept.periodStart)) {
      byPolicy.set(balance.policyId, balance);
    }
  }
  return [...byPolicy.values()];
};

const unitOf = (policy: TimeOffPolicy | undefined) => (policy?.unit === TimeOffPolicyUnit.Hours ? "hours" : "days");

/**
 * A request's days as Home writes them: a span ("4–7 Dec"), or one day with its weekday ("Fri, 4 Dec"); no year.
 * A half is named ("Fri, 4 Dec, first half", "4 Dec second half – 7 Dec").
 */
const useRequestDays = () => {
  const dates = useShortDates();
  const spanText = useLeaveSpanText();
  return (request: TimeOffRequest) =>
    hasPart(spanOf(request))
      ? spanText(spanOf(request), { weekday: request.startDate === request.endDate, hideYear: true })
      : request.startDate === request.endDate
        ? dates.date(request.startDate, { weekday: true, hideYear: true })
        : dates.range(request.startDate, request.endDate, { hideYear: true });
};

/** A request's status as an icon and a word with no fill: Pending in amber, Approved in pine. */
const RequestStatus: React.FC<{ pending: boolean }> = ({ pending }) => {
  const t = useTranslations("home");
  return (
    <span className={cn("flex shrink-0 items-center gap-1 text-hint leading-5 font-medium", pending ? "text-status-pending-text" : "text-status-approved-text")}>
      <Icon icon={pending ? HourglassIcon : CheckmarkCircle02Icon} size="sm" className="size-3.5" />
      {pending ? t("timeOff.pending") : t("timeOff.approved")}
    </span>
  );
};

/** A request as a one-line pill: its dates and its status. `wide` (Large) puts the status at the right end. */
const RequestPill: React.FC<{ request: TimeOffRequest; href: string; tabIndex?: number; wide?: boolean }> = ({ request, href, tabIndex, wide }) => {
  const days = useRequestDays();
  const pending = request.status !== "APPROVED";
  return (
    <Link
      href={href}
      tabIndex={tabIndex}
      className={cn(
        "inline-flex h-9 min-w-0 items-center gap-2 rounded-pill text-label leading-5 text-primary",
        wide ? "justify-between pr-[18px] pl-4" : "pr-3.5 pl-3",
        pending ? "border border-dashed border-accent bg-card" : "bg-subtle",
      )}
    >
      <span className="truncate">{days(request)}</span>
      <RequestStatus pending={pending} />
    </Link>
  );
};

/** A request in the "+N" menu. */
const RequestRow: React.FC<{ request: TimeOffRequest }> = ({ request }) => {
  const days = useRequestDays();
  const leaveHref = useLeaveRequestHref();
  return (
    <Link
      href={leaveHref(request.id)}
      className="flex h-8 min-w-0 items-center justify-between gap-3 rounded-control px-2 text-label text-primary hover:bg-subtle"
    >
      <span className="truncate">{days(request)}</span>
      <RequestStatus pending={request.status !== "APPROVED"} />
    </Link>
  );
};

/**
 * The reader has no policy: whoever can put that right gets the button that does it — setting time off up where the
 * company has no policy in use, else giving themself one.
 */
const NoPolicyCard: React.FC<HomeWidgetProps & { userId: string; policies: TimeOffPolicy[]; balances: EmployeeTimeOffBalance[] }> = ({
  size, preview, userId, policies, balances,
}) => {
  const t = useTranslations("home");
  const [assigning, setAssigning] = useState(false);
  const canManage = useCanAccess("PEOPLE.TIME_OFF_POLICIES", "MANAGE");
  const canAssign = useCanAccess("PEOPLE.TIME_OFF_POLICIES", "EDIT");
  const inUse = policies.some((policy) => policy.status === TimeOffPolicyStatus.Active);
  const step = !inUse && canManage ? "setUp" : inUse && canAssign ? "assign" : null;
  const title = t(step === "setUp" ? "timeOff.setUpTitle" : "timeOff.emptyTitle");
  const line = t(step === "setUp" ? "timeOff.setUpLine" : step === "assign" ? "timeOff.assignLine" : "timeOff.emptyLine");

  const look = { size: size === "S" ? ("sm" as const) : ("md" as const), className: size === "S" ? "w-full leading-5" : "mt-2" };
  const tabIndex = preview ? -1 : undefined;
  const action =
    step === "setUp" ? (
      <Button asChild {...look}>
        <Link href="/settings/time/time-off" tabIndex={tabIndex}>{t("timeOff.setUp")}</Link>
      </Button>
    ) : step === "assign" ? (
      <Button type="button" {...look} tabIndex={tabIndex} onClick={() => setAssigning(true)}>
        {t("timeOff.assignPolicy")}
      </Button>
    ) : null;

  return (
    <WidgetCard title={t("widgets.timeOff.title")} size={size} bare>
      {size === "S" ? (
        <>
          <p className="text-label leading-5 text-tertiary">{t("timeOff.label")}</p>
          <p className="text-card-title text-primary">{title}</p>
          <div className="mt-auto">{action ?? <p className="text-label font-normal text-secondary">{line}</p>}</div>
        </>
      ) : (
        <WidgetEmpty size={size} scene="time-off-s" title={title} line={line} lineClassName="max-w-[234px]" action={action} />
      )}
      {assigning && (
        <AssignTimeOffPolicyModal userId={userId} firstName={null} policies={policies} balances={balances} onCloseAction={() => setAssigning(false)} />
      )}
    </WidgetCard>
  );
};

/**
 * The reader's own time off: what is left of the main type as the hero, the other types as a list, the nearest request
 * and "+N" for the rest. Only what is left — never "of N", a total or "used"; a type without a limit says "No limit".
 */
export const TimeOffWidget: React.FC<HomeWidgetProps> = ({ size, preview }) => {
  const t = useTranslations("home");
  const { format: formatDayAmount } = useDayAmount();
  const leaveHref = useLeaveRequestHref();
  const { userId } = useCurrentUser();
  const settings = useUserSettings();
  const balances = useEmployeeTimeOffBalancesByUser({ userId: userId ?? "" });
  const policies = useTimeOffPolicies();
  const requests = useTimeOffRequestsByUser({ userId: userId ?? "" });
  const requestTimeOff = useRequestTimeOff();
  const title = t("widgets.timeOff.title");
  const myTimeOff = userId ? `/organization/people/${userId}/time-off` : "/time-off";

  if (!userId || balances.isLoading || policies.isLoading || requests.isLoading) {
    return (
      <WidgetCard title={title} size={size}>
        <WidgetSkeleton number rows={size === "S" ? 0 : 2} />
      </WidgetCard>
    );
  }
  // Without the policies "none" and "not read" look the same, and only the first may offer to set time off up.
  const failed = [balances, requests, policies].filter((read) => read.error);
  if (failed.length > 0) {
    return (
      <WidgetCard title={title} size={size}>
        <WidgetError
          size={size}
          message={t("card.couldNotLoad", { thing: "timeOff" })}
          onRetry={() => failed.forEach((read) => void read.refetch())}
        />
      </WidgetCard>
    );
  }

  const today = isoDateInZone(new Date(), settings.data?.companyTimeZone);
  const order = new Map((policies.data ?? []).map((policy, i) => [policy.id, i]));
  const policyMap = new Map((policies.data ?? []).map((policy) => [policy.id, policy]));
  const current = currentBalances(balances.data ?? [], today).sort(
    (a, b) => (order.get(a.policyId) ?? 99) - (order.get(b.policyId) ?? 99),
  );
  if (current.length === 0) {
    return <NoPolicyCard size={size} preview={preview} userId={userId} policies={policies.data ?? []} balances={balances.data ?? []} />;
  }

  const [main, ...others] = current;
  const mainPolicy = policyMap.get(main.policyId);
  const left = (balance: EmployeeTimeOffBalance) => {
    const policy = policyMap.get(balance.policyId);
    if (policy?.unlimitedQuota) return t("timeOff.noLimit");
    return t.rich("timeOff.left", {
      amount: formatDayAmount(balance.availableBalance),
      count: balance.availableBalance,
      unit: unitOf(policy),
      b: (chunks) => <span className="font-semibold text-primary">{chunks}</span>,
    });
  };
  // The policy's own name (not the leave type): "23 days left · Annual leave", "Sick leave".
  const typeName = (policy: TimeOffPolicy | undefined) => policy?.name || policy?.leaveTypeName || "";
  const upcoming = (requests.data ?? [])
    .filter((r) => HOLDING.has(r.status) && r.endDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const mainWord = t("timeOff.mainWord", {
    name: typeName(mainPolicy),
    count: main.availableBalance,
    unit: unitOf(mainPolicy),
  });
  // A main type with no limit has no number to show; it says so in words.
  const heroValue = mainPolicy?.unlimitedQuota ? t("timeOff.noLimit") : formatDayAmount(main.availableBalance);
  const heroWord = mainPolicy?.unlimitedQuota ? typeName(mainPolicy) : mainWord;
  const requestButton = (wide: boolean, small?: boolean) =>
    requestTimeOff && (
      <Button type="button" size={small ? "sm" : "md"} className={cn(wide && "w-full", small && "leading-5" /* 13/20 in Small */)} tabIndex={preview ? -1 : undefined} onClick={requestTimeOff}>
        {t("timeOff.requestTimeOff")}
      </Button>
    );
  const tab = preview ? -1 : undefined;

  if (size === "S") {
    return (
      <WidgetCard title={title} size={size} bare className="gap-3">
        <div className="flex min-w-0 items-center justify-between gap-3 text-label leading-5">
          <span className="text-tertiary">{t("timeOff.label")}</span>
          <Link href={myTimeOff} tabIndex={tab} className="shrink-0 text-accent-text underline-offset-4 hover:underline">
            {t("timeOff.link")}
          </Link>
        </div>
        <BigNumber size="s" value={heroValue} word={heroWord} className="-mt-2.5" />
        <div className="mt-auto">{requestButton(true, true)}</div>
      </WidgetCard>
    );
  }

  const otherTypes = (
    <ul className="flex flex-col gap-1">
      {others.map((balance) => (
        <li key={balance.id} className="flex items-baseline justify-between gap-3 text-label font-normal text-secondary">
          <span className="truncate">{typeName(policyMap.get(balance.policyId))}</span>
          <span className="shrink-0">{left(balance)}</span>
        </li>
      ))}
    </ul>
  );

  // "+2" (M) or "+2 more" (L), opening the rest in a menu.
  const moreMenu = (rest: TimeOffRequest[], long: boolean) =>
    rest.length > 0 && (
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            tabIndex={tab}
            className={cn(
              "shrink-0 text-hint leading-5 font-medium",
              long
                ? "w-fit pl-4 text-accent-text underline-offset-4 hover:underline"
                : "inline-flex size-9 items-center justify-center rounded-pill bg-subtle text-secondary hover:bg-mist",
            )}
          >
            {long ? t("timeOff.moreLong", { count: rest.length }) : t("timeOff.more", { count: rest.length })}
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="flex w-64 flex-col p-2">
          {rest.map((request) => (
            <RequestRow key={request.id} request={request} />
          ))}
          <span aria-hidden className="my-1 h-px bg-divider" />
          <Link href={myTimeOff} className="flex h-8 items-center rounded-control px-2 text-label text-accent-text hover:bg-subtle">
            {t("timeOff.allInMyTimeOff")}
          </Link>
        </PopoverContent>
      </Popover>
    );

  const hero = (
    <BigNumber
      size={size === "L" ? "xl" : "l"}
      value={heroValue}
      word={heroWord}
      className={cn("flex-col items-start gap-0", size === "L" && "[&>span:first-child]:leading-[72px]")}
    />
  );

  if (size === "M") {
    const [nearest, ...rest] = upcoming;
    return (
      <WidgetCard title={title} size={size} aside={<WidgetLink href={myTimeOff}>{t("timeOff.link")}</WidgetLink>}>
        {hero}
        {others.length > 0 && <div className="border-t border-divider pt-2.5">{otherTypes}</div>}
        <div className="mt-auto flex flex-col gap-3">
          {nearest && (
            <div className="flex min-w-0 items-center gap-2">
              <RequestPill request={nearest} href={leaveHref(nearest.id)} tabIndex={tab} />
              {moreMenu(rest, false)}
            </div>
          )}
          {requestButton(true)}
        </div>
      </WidgetCard>
    );
  }

  const shown = upcoming.slice(0, 3);
  const rest = upcoming.slice(3);
  return (
    <WidgetCard title={title} size={size} aside={<WidgetLink href={myTimeOff}>{t("timeOff.link")}</WidgetLink>}>
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-7">
        <div className="flex min-w-0 flex-col gap-4">
          {hero}
          {others.length > 0 && <div className="border-t border-divider pt-2.5">{otherTypes}</div>}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          {shown.length > 0 && <p className="text-hint leading-5 font-medium text-tertiary">{t("timeOff.comingUp")}</p>}
          {shown.map((request) => (
            <RequestPill key={request.id} request={request} href={leaveHref(request.id)} tabIndex={tab} wide />
          ))}
          {moreMenu(rest, true)}
          <div className="mt-auto flex justify-end">{requestButton(false)}</div>
        </div>
      </div>
    </WidgetCard>
  );
};
