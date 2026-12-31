"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CancelCircleIcon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { Skeleton } from "@/components/desact/skeleton";
import { requestIdOf } from "@/components/modules/timeOff/lib/requestLink";
import { useLeaveRequestHref } from "@/components/modules/timeOff/lib/useLeaveRequestHref";
import { cn } from "@/lib/cn";
import { useDisplayLanguage } from "@/lib/date";
import { isPostHref } from "@/lib/navigation/postLink";
import type { InboxDayKey, Notification } from "@/models/notifications";
import { TestTag } from "./TestTag";
import { isTestLine, updateWords } from "./updateWords";
import { useUpdateTime } from "./useUpdateTime";

const Outcome: React.FC<{ outcome: Notification["outcome"] }> = ({ outcome }) => {
  const t = useTranslations("notifications");
  // A question withdrawn or taken over ended with no answer to name.
  if (!outcome || outcome === "CLOSED") return null;
  const bad = outcome === "DECLINED";
  return (
    <span className={cn("flex shrink-0 items-center gap-1.5 text-label", bad ? "text-danger-text" : "text-status-approved-text")}>
      <Icon icon={bad ? CancelCircleIcon : CheckmarkCircle02Icon} size="sm" />
      {t(`inbox.outcome.${outcome}`)}
    </span>
  );
};

/** One thing that happened, on one line. Its one button shows on hover and with the keyboard; a phone always has it. */
export const UpdateRow: React.FC<{
  notification: Notification;
  day: InboxDayKey;
  action?: { label: string; icon: IconSvgElement; onClick: () => void };
}> = ({ notification, day, action }) => {
  const t = useTranslations("notifications");
  const language = useDisplayLanguage();
  const time = useUpdateTime();
  const leaveHref = useLeaveRequestHref();
  const { icon, title, detail, href } = updateWords(notification, t, language);
  const requestId = requestIdOf(href);
  // A request opens over this page rather than over Home.
  const target = requestId ? leaveHref(requestId) : href;
  const said = (
    <>
      {isTestLine(notification) && <TestTag />}
      {title}
    </>
  );

  return (
    <li
      data-row={notification.id}
      className={cn(
        "group/update relative flex min-h-14.5 items-center gap-3.5 rounded-update-row px-4 py-2.75 focus-within:bg-subtle hover:bg-subtle max-md:px-2",
      )}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-tint bg-mist text-secondary">
        <Icon icon={icon} size="md" />
      </span>
      <div className="flex min-w-0 flex-1 items-baseline gap-2.5 max-md:flex-col max-md:gap-0">
        <p className="max-w-full shrink-0 truncate text-body text-secondary max-md:whitespace-normal">
          {target ? (
            <Link
              href={target}
              scroll={requestId || isPostHref(target) ? false : undefined}
              className="outline-none after:absolute after:inset-0 after:rounded-update-row focus-visible:after:shadow-focus"
            >
              {said}
            </Link>
          ) : said}
        </p>
        {detail && <p className="min-w-0 truncate text-label font-normal text-tertiary max-md:max-w-full max-md:whitespace-normal">{detail}</p>}
      </div>
      <Outcome outcome={notification.outcome} />
      <time dateTime={notification.createdAt} className="shrink-0 text-hint text-tertiary">
        {time(notification.createdAt, day)}
      </time>
      <span className="flex w-9 shrink-0 justify-end">
        {action && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={action.label}
                onClick={action.onClick}
                className="relative z-10 flex size-9 items-center justify-center rounded-pill bg-card text-accent-text opacity-0 shadow-raised outline-none group-focus-within/update:opacity-100 group-hover/update:opacity-100 focus-visible:shadow-focus pointer-coarse:opacity-100"
              >
                <Icon icon={action.icon} size="sm" className="size-4.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent>{action.label}</TooltipContent>
          </Tooltip>
        )}
      </span>
    </li>
  );
};

export const UpdateRowSkeleton = () => (
  <div className="flex h-14.5 items-center gap-3.5 px-4" aria-hidden>
    <Skeleton className="size-9 shrink-0 rounded-tint" />
    <Skeleton className="h-3.5 w-2/5" />
    <Skeleton className="h-3 w-1/5" />
  </div>
);
