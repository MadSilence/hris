"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import type { TimeOffApprovalStepDTO } from "@/api/modules/timeOff/timeOffRequests/dto";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Icon } from "@/components/desact/icon";
import { useUser } from "@/components/hooks/useUser/useUser";
import { cn } from "@/lib/cn";
import { initialsOf } from "@/models/user/personName";

const SHOWN = 3;

/** Every approver up to three; of more, the last who approved, the one it waits for and the next. */
export const pathOf = (steps: TimeOffApprovalStepDTO[]): TimeOffApprovalStepDTO[] => {
  const asked = steps.filter((s) => s.state !== "SKIPPED" && s.state !== "DECLINED");
  if (asked.length <= SHOWN) return asked;
  const done = asked.filter((s) => s.state === "DONE").slice(-1);
  return [...done, ...asked.filter((s) => s.state !== "DONE")].slice(0, SHOWN);
};

const Approver: React.FC<{ step: TimeOffApprovalStepDTO }> = ({ step }) => {
  const t = useTranslations("leave");
  const done = step.state === "DONE";
  const next = step.state === "NOT_YET";
  const id = done ? step.decidedBy ?? step.askedUserId : step.reassignedToUserId ?? step.askedUserId;
  const { data: user } = useUser(id ?? "");
  const name = (done ? step.decidedByName : step.reassignedToName) ?? step.askedUserName ?? step.askedRoleName ?? t("full.steps.nobody");
  return (
    <li className="flex min-w-0 items-center gap-2.5">
      <span className="relative shrink-0">
        <Avatar className={cn("size-9", next && "opacity-50")}>
          {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
          <AvatarFallback name={name}>{initialsOf(name)}</AvatarFallback>
        </Avatar>
        {done && (
          <span className="absolute -right-1 -bottom-1 flex size-[18px] items-center justify-center rounded-pill border-2 border-card bg-status-approved-icon text-on-inverse">
            <Icon icon={Tick02Icon} size="sm" className="size-3" />
          </span>
        )}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className={cn("truncate text-label text-primary", !done && !next && "font-semibold")}>{name}</span>
        <span className={cn("text-hint", done || next ? "text-secondary" : "text-status-pending-text")}>
          {done ? t("full.path.approved") : next ? t("full.path.next") : t("full.path.waiting")}
        </span>
      </span>
    </li>
  );
};

/** The way of the reader's own request: who approved, whom it waits for, who is next. */
export const ApprovalPath: React.FC<{ steps: TimeOffApprovalStepDTO[]; className?: string }> = ({ steps, className }) => (
  <ol className={cn("flex items-center gap-3 rounded-card bg-status-pending-bg/50 px-4.5 py-4 max-sm:flex-col max-sm:items-start", className)}>
    {pathOf(steps).map((step, i) => (
      <React.Fragment key={step.approvalOrder}>
        {i > 0 && <li aria-hidden className="h-0.5 min-w-4 flex-1 bg-status-pending-border max-sm:hidden" />}
        <Approver step={step} />
      </React.Fragment>
    ))}
  </ol>
);
