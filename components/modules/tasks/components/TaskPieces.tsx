"use client";

import { firstWordOf } from "@/models/user/personName";
import * as React from "react";
import { useTranslations } from "next-intl";
import {
  UserRemove01Icon,
  CheckListIcon,
  File01Icon,
  FlashIcon,
  Home03Icon,
  HourglassIcon,
  IdCardIcon,
  Location01Icon,
  LockKeyIcon,
  Logout03Icon,
  Note01Icon,
  SignatureIcon,
  Task01Icon,
  Tick02Icon,
  UserCheck01Icon,
  Clock01Icon,
} from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { cn } from "@/lib/cn";
import { type Ref, type Task, type TaskSource } from "@/models/lifecycle";

/** The first name a card says: the server's, else the first word of the name. */
export const firstNameOf = (ref: Pick<Ref, "name" | "firstName"> | null | undefined): string =>
  ref?.firstName?.trim() || firstWordOf(ref?.name);

export const Face: React.FC<{ person: Ref | null | undefined; size?: 18 | 20; className?: string }> = ({ person, size = 18, className }) => (
  <PersonAvatar
    name={person?.name ?? ""}
    avatarUrl={person?.avatarUrl ?? null}
    size={20}
    className={cn(size === 18 && "size-[18px]", "shrink-0", className)}
  />
);

export const SOURCE_ICON: Record<TaskSource, IconSvgElement> = {
  ONBOARDING: Home03Icon,
  OFFBOARDING: Logout03Icon,
  SIGNING: SignatureIcon,
  NOTE: Note01Icon,
  DOCUMENT_REQUEST: File01Icon,
  MANUAL: CheckListIcon,
  APPROVAL: UserCheck01Icon,
  REVIEW: CheckListIcon,
  AUTOMATION: FlashIcon,
  FORM: Task01Icon,
  RETENTION: LockKeyIcon,
  SET_INACTIVE: UserRemove01Icon,
  OVERTIME_CREDIT: Clock01Icon,
  HOME_ADDRESS: Location01Icon,
  DETAILS: IdCardIcon,
};

/** Where a task comes from in words; null where the title says it all: a hand-made task, the home address. */
export const useSourceLabel = () => {
  const t = useTranslations("tasks");
  return (source: TaskSource | undefined): string | null =>
    !source || source === "MANUAL" || source === "HOME_ADDRESS" ? null : t(`source.${source}`);
};

/**
 * The left slot: a tick where the reader can do the task; the assignee's face where somebody else does it; an
 * hourglass while it waits for another task.
 */
export const TickSlot: React.FC<{
  task: Task;
  onTick: () => void;
  busy?: boolean;
  /** Ticked a moment ago and on its way out of the list. */
  done?: boolean;
}> = ({ task, onTick, busy, done }) => {
  const t = useTranslations("tasks");
  if (done) {
    return (
      <span role="checkbox" aria-checked aria-disabled aria-label={t("card.tick", { title: task.title })} className="grid size-5 shrink-0 place-items-center rounded-pill bg-status-approved-fill text-on-accent">
        <Icon icon={Tick02Icon} size="sm" className="tick-drawn size-3" />
      </span>
    );
  }
  if (task.status === "WAITING") {
    return (
      <span className="grid size-5 shrink-0 place-items-center rounded-pill bg-mist" role="img" aria-label={t("card.waiting")}>
        <Icon icon={HourglassIcon} size="sm" className="size-3 text-tertiary" />
      </span>
    );
  }
  if (task.canComplete) {
    return (
      <button
        type="button"
        role="checkbox"
        aria-checked={false}
        aria-label={t("card.tick", { title: task.title })}
        disabled={busy}
        onClick={(e) => {
          e.stopPropagation();
          onTick();
        }}
        className="size-5 shrink-0 rounded-pill border-[1.5px] border-strong bg-card transition-colors hover:border-accent disabled:opacity-60"
      />
    );
  }
  const first = firstNameOf(task.assignee);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className="shrink-0 rounded-pill outline-none focus-visible:shadow-focus" aria-label={t("card.onlyCanTick", { name: first })}>
          <Face person={task.assignee} size={20} />
        </span>
      </TooltipTrigger>
      <TooltipContent>{t("card.onlyCanTick", { name: first })}</TooltipContent>
    </Tooltip>
  );
};

/** The done tick of the Completed list: always green, never the accent. */
export const DoneTick: React.FC<{ label: string }> = ({ label }) => (
  <span role="img" aria-label={label} className="grid size-5 shrink-0 place-items-center rounded-pill bg-status-approved-fill text-on-accent">
    <Icon icon={Tick02Icon} size="sm" className="size-3" />
  </span>
);
