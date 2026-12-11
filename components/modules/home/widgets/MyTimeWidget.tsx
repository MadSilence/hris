"use client";

import React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useShortDates } from "@/lib/date";
import { formatMinutes } from "@/models/attendance";
import { useMyAttendanceWeek } from "@/components/modules/attendance/hooks";
import { BigNumber, WidgetCard, WidgetEmpty, WidgetError, WidgetLink, WidgetSkeleton } from "@/components/modules/home/components/WidgetCard";
import type { HomeWidgetProps } from "./catalogue";

const tabHref = (userId: string, query?: Record<string, string>) =>
  `/organization/people/${userId}/attendance${query ? `?${new URLSearchParams(query).toString()}` : ""}`;

const StatusLine: React.FC<{ missing: number }> = ({ missing }) => {
  const t = useTranslations("home");
  return missing > 0 ? (
    <p className="flex items-center gap-2 text-body font-medium text-status-pending-text">
      <span className="size-2 shrink-0 rounded-pill bg-status-pending-icon" aria-hidden />
      {t("widgets.myTime.missing", { count: missing })}
    </p>
  ) : (
    <p className="flex items-center gap-2 text-body font-medium text-status-approved-text">
      <Icon icon={CheckmarkCircle02Icon} size="sm" className="text-status-approved-icon" />
      {t("widgets.myTime.allLogged")}
    </p>
  );
};

/**
 * The reader's own week: hours logged out of the week's norm, the days with no hours, and Log hours. Hours are logged
 * on the Attendance tab, never clocked in here.
 */
export const MyTimeWidget: React.FC<HomeWidgetProps> = ({ size, preview }) => {
  const t = useTranslations("home");
  const dates = useShortDates();
  const { userId } = useCurrentUser();
  const week = useMyAttendanceWeek(!preview);
  const title = t("widgets.myTime.title");
  const aside = userId ? <WidgetLink href={tabHref(userId)}>{t("widgets.myTime.myAttendance")}</WidgetLink> : null;
  const tab = preview ? -1 : undefined;

  if (preview || !userId || week.isLoading) {
    return (
      <WidgetCard title={title} size={size} aside={aside}>
        <WidgetSkeleton number rows={size === "S" ? 0 : 1} />
      </WidgetCard>
    );
  }
  if (week.error || !week.data) {
    return (
      <WidgetCard title={title} size={size} aside={aside}>
        <WidgetError size={size} message={t("widgets.myTime.couldNotLoad")} onRetry={() => void week.refetch()} />
      </WidgetCard>
    );
  }
  const data = week.data;
  if (!data.tracked) {
    return (
      <WidgetCard title={title} size={size} aside={aside}>
        <WidgetEmpty scene="attendance" size={size} title={t("widgets.myTime.notTrackedTitle")} line={t("widgets.myTime.notTrackedLine")} />
      </WidgetCard>
    );
  }

  const missing = data.missingDays;
  const share = data.expectedMinutes > 0 ? Math.min(1, data.loggedMinutes / data.expectedMinutes) : 0;
  const logHref = tabHref(userId, { day: missing[0] ?? data.today, log: "1" });
  const logButton = (
    <Button asChild className="w-full" tabIndex={tab}>
      <Link href={logHref}>{t("widgets.myTime.log")}</Link>
    </Button>
  );

  if (size === "S") {
    return (
      <WidgetCard title={title} size={size} aside={aside}>
        <div className="mt-auto flex flex-col gap-3">
          <StatusLine missing={missing.length} />
          {logButton}
        </div>
      </WidgetCard>
    );
  }

  const summary = (
    <div className="flex h-full min-w-0 flex-col">
      <BigNumber
        size="l"
        value={<span className="tabular-nums">{formatMinutes(data.loggedMinutes)}</span>}
      />
      <p className="text-body text-secondary">{t("widgets.myTime.ofWeek", { time: formatMinutes(data.expectedMinutes) })}</p>
      <span className="mt-3 block h-1.5 w-full overflow-hidden rounded-pill bg-mist">
        <span className="block h-full rounded-pill bg-accent" style={{ width: `${share * 100}%` }} />
      </span>
      <div className="mt-4 border-t border-divider pt-3">
        <StatusLine missing={missing.length} />
      </div>
      <div className="mt-auto pt-3">{logButton}</div>
    </div>
  );

  if (size === "M") {
    return <WidgetCard title={title} size={size} aside={aside}>{summary}</WidgetCard>;
  }

  return (
    <WidgetCard title={title} size={size} aside={aside}>
      <div className="grid min-h-0 flex-1 grid-cols-[206px_1fr] gap-6">
        {summary}
        <div className="flex min-h-0 flex-col rounded-card bg-mist p-4">
          {missing.length === 0 ? (
            <p className="m-auto text-body font-medium text-status-approved-text">{t("widgets.myTime.allLogged")}</p>
          ) : (
            <>
              <p className="pb-2 text-body font-medium text-status-pending-text">{t("widgets.myTime.missing", { count: missing.length })}</p>
              <ul className="min-h-0 overflow-y-auto">
                {missing.map((day) => (
                  <li key={day} className="flex h-11 items-center justify-between gap-2 border-t border-divider">
                    <span className="text-body text-primary">{dates.date(day, { weekday: true, hideYear: true })}</span>
                    <Button asChild variant="secondary" size="sm" tabIndex={tab}>
                      <Link href={tabHref(userId, { day, log: "1" })}>{t("widgets.myTime.log")}</Link>
                    </Button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </WidgetCard>
  );
};
