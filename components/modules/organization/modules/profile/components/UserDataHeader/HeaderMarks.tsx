"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Login03Icon, Logout03Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Icon } from "@/components/desact/icon";
import { PROCESS_VISUALS } from "@/components/modules/tasks";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/cn";
import { useDateFormatter, useShortDates } from "@/lib/date";
import { leaveClasses } from "@/lib/theme/leave";
import { initialsOf } from "@/models/user/personName";
import { isProspectiveStatus } from "@/models/user/status";
import type { User } from "@/models/user/User";
import type { AccountPill, NameStatus } from "./headerStatus";

/**
 * One line under the chips saying where the person stands before they are an employee: when they
 * start, and where their invitation is. Nothing for somebody already working and registered. The start date is left
 * out while the pill beside the name says it (`startsShown`).
 */
export function LifecycleNote({ user, startsShown }: { user: User; startsShown: boolean }) {
  const t = useTranslations("organization");
  const formatDisplayDate = useDateFormatter();
  const parts: string[] = [];

  if (isProspectiveStatus(user.status) && !(startsShown && user.hireDate)) {
    parts.push(user.hireDate
      ? t("profile.lifecycleNote.starts", { date: formatDisplayDate(user.hireDate, { style: "medium" }) })
      : t("profile.lifecycleNote.noStartDate"));
  }
  if (user.inviteScheduledFor) {
    parts.push(t("profile.lifecycleNote.invitationGoesOut", { date: formatDisplayDate(user.inviteScheduledFor, { style: "medium" }) }));
  } else if (user.accountStatus === "INVITED" && user.inviteSentAt) {
    parts.push(t("profile.lifecycleNote.invited", { date: formatDisplayDate(user.inviteSentAt, { style: "medium" }) }));
  } else if (user.accountStatus === "DRAFT") {
    parts.push(t("profile.lifecycleNote.notInvited"));
  }
  if (user.accountLocked) {
    parts.push(t("profile.lifecycleNote.locked"));
  }
  if (user.pendingEmail) {
    parts.push(t("profile.lifecycleNote.pendingEmail", { email: user.pendingEmail }));
  }

  if (parts.length === 0) return null;
  // The dates are written in the reader's locale, which the server does not know, so the server's and the browser's
  // text differ.
  return (
    <p className="mt-2 text-body text-tertiary" suppressHydrationWarning>
      {parts.join(" · ")}
    </p>
  );
}

/** A fact: a round mark, then the label over the value; on a narrow page, a line of the folded list. */
export function HeaderFact({ label, mark, children }: { label: string; mark: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-3 @max-[1000px]/page:max-w-full">
      <span className="contents @max-[1000px]/page:hidden">{mark}</span>
      <div className="min-w-0 @max-[1000px]/page:flex @max-[1000px]/page:items-baseline">
        <p className="text-hint text-tertiary @max-[1000px]/page:w-[60px] @max-[1000px]/page:shrink-0">{label}</p>
        {/* Label → value 2 for every fact: a link or a tooltip's span inside is a block of the line's height,
            so an inline box no longer sits lower than plain text. */}
        <div className="mt-0.5 truncate text-body font-medium text-primary @max-[1000px]/page:mt-0 @max-[1000px]/page:min-w-0">{children}</div>
      </div>
    </div>
  );
}

/** A fact's mark when it is not a face: a circle with an icon. */
export function FactIcon({ icon }: { icon: React.ComponentProps<typeof Icon>["icon"] }) {
  return (
    <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-pill bg-mist text-secondary">
      <Icon icon={icon} size="sm" />
    </span>
  );
}

/**
 * The one status beside the name: Starts and Last day are status pills; Back is a pill in the policy's
 * leave colour; the next leave is quiet text with the policy's dot and opens the Time off tab. A policy the reader
 * may not see is gray, "Away".
 */
export function NameStatusMark({ status, userId }: { status: NameStatus; userId: string }) {
  const t = useTranslations("organization");
  const dates = useShortDates();
  switch (status.kind) {
    case "starts":
      return <StatusBadge status="scheduled" label={t("profile.header.starts", { date: dates.date(status.date, { weekday: true }) })} />;
    case "lastDay":
      // The offboarding's Bronze — the process colour, product-wide.
      return (
        <span className={cn("inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-pill px-2 text-hint font-semibold", PROCESS_VISUALS.OFFBOARDING.line)}>
          <Icon icon={Logout03Icon} size="sm" className={cn("size-3.5", PROCESS_VISUALS.OFFBOARDING.iconClass)} />
          {t("profile.header.lastDay", { date: dates.date(status.date, { weekday: true }) })}
        </span>
      );
    case "onboarding":
      return <OnboardingStatusMark done={status.done} total={status.total} />;
    case "back": {
      const leave = leaveClasses(status.color ?? "gray");
      return (
        <span
          title={status.policy ?? t("profile.header.away")}
          className={cn("inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-pill pr-2.5 pl-2 text-hint font-semibold", leave.approved)}
        >
          <span aria-hidden className={cn("size-2 rounded-pill", leave.edge)} />
          {t("profile.header.back", { date: dates.date(status.date, { weekday: true }) })}
        </span>
      );
    }
    case "nextLeave": {
      const leave = leaveClasses(status.color ?? "gray");
      const href = `/organization/people/${encodeURIComponent(userId)}/time-off`;
      return (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-label text-secondary no-underline hover:underline"
        >
          <span aria-hidden className={cn("size-2 rounded-pill", leave.edge)} />
          {t("profile.header.nextLeave", {
            policy: status.policy ?? t("profile.header.away"),
            dates: dates.range(status.start, status.end),
          })}
        </Link>
      );
    }
  }
}

/** "Onboarding · 4 of 12" in the onboarding's green with Login03. */
function OnboardingStatusMark({ done, total }: { done: number; total: number }) {
  const tTasks = useTranslations("tasks");
  const tLifecycle = useTranslations("lifecycle");
  return (
    <span className={cn("inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-pill px-2 text-hint font-semibold", PROCESS_VISUALS.ONBOARDING.line)}>
      <Icon icon={Login03Icon} size="sm" className={cn("size-3.5", PROCESS_VISUALS.ONBOARDING.iconClass)} />
      {tTasks("header.progress", { process: tLifecycle("processType.ONBOARDING"), done, total })}
    </span>
  );
}

/** The account, always on the right: the shared status chip, Locked and Login paused included. */
export function AccountPillMark({ pill }: { pill: AccountPill }) {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const label = {
    active: tCommon("status.active"),
    inactive: tCommon("status.inactive"),
    invited: tCommon("accountStatus.invited"),
    draft: tCommon("accountStatus.draft"),
    blocked: tCommon("accountStatus.blocked"),
    locked: t("profile.header.locked"),
    signInPaused: t("profile.header.signInPaused"),
  }[pill.word];
  return <StatusBadge status={pill.tone} label={label} icon={pill.word === "invited" ? Mail01Icon : undefined} />;
}

export function ProfileAvatar({ url, fullName }: { url: string | null; fullName: string }) {
  return (
    <Avatar key={url ?? "avatar-fallback"} className="size-24">
      {url ? <AvatarImage src={url} alt={fullName}/> : null}
      {/* The name picks the tag colour. */}
      <AvatarFallback name={fullName} className="text-greeting">{initialsOf(fullName)}</AvatarFallback>
    </Avatar>
  );
}
