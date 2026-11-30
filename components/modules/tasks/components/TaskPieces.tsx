"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  CheckListIcon,
  File01Icon,
  FlashIcon,
  Home03Icon,
  HourglassIcon,
  Logout03Icon,
  Note01Icon,
  SignatureIcon,
  Tick02Icon,
  UserCheck01Icon,
} from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { PersonAvatar } from "@/components/modules/automations/shared/PersonAvatar";
import { cn } from "@/lib/cn";
import { requiresFile, type Ref, type Task, type TaskSource } from "@/models/lifecycle";

/** The first name a card says: the server's, else the first word of the name. */
export const firstNameOf = (ref: Pick<Ref, "name" | "firstName"> | null | undefined): string =>
  ref?.firstName?.trim() || (ref?.name ?? "").trim().split(/\s+/)[0] || "";

/** A face 18 or 20 — the photo, or the initials on their tint. */
export const Face: React.FC<{ person: Ref | null | undefined; size?: 18 | 20; className?: string }> = ({ person, size = 18, className }) => (
  <PersonAvatar
    name={person?.name ?? ""}
    avatarUrl={person?.avatarUrl ?? null}
    size={20}
    className={cn(size === 18 && "size-[18px]", "shrink-0", className)}
  />
);

/** The source tile's icon (ICONS.md): the board's house for onboarding, as drawn. */
export const SOURCE_ICON: Record<TaskSource, IconSvgElement> = {
  PREBOARDING: Home03Icon,
  ONBOARDING: Home03Icon,
  OFFBOARDING: Logout03Icon,
  SIGNING: SignatureIcon,
  NOTE: Note01Icon,
  DOCUMENT_REQUEST: File01Icon,
  MANUAL: CheckListIcon,
  APPROVAL: UserCheck01Icon,
  REVIEW: CheckListIcon,
  AUTOMATION: FlashIcon,
};

/**
 * Where a task comes from in words — "Onboarding", "Signing", "From a note". A hand-made task says nothing (an open
 * question to the designers; the board draws none), so it is null.
 */
export const useSourceLabel = () => {
  const t = useTranslations("tasks");
  return (source: TaskSource | undefined): string | null =>
    !source || source === "MANUAL" ? null : t(`source.${source}`);
};

/** A task closed in one tick, with nothing to fill, attach or answer; any other opens its window. */
export const isOneTick = (task: Task): boolean =>
  (task.kind === "TODO" && !requiresFile(task)) || task.kind === "ACKNOWLEDGE";

/**
 * The card's and the row's left slot (profile-tasks § Layout 4): **a round tick** (20, 1.5 px #B4B4BA, SPEC 13.11)
 * where the reader can do the task; **the assignee's face** where somebody else does it, "Only Anna can tick this" in
 * the light tooltip; **an hourglass on Mist** while it waits for another task.
 */
export const TickSlot: React.FC<{
  task: Task;
  onTick: () => void;
  busy?: boolean;
}> = ({ task, onTick, busy }) => {
  const t = useTranslations("tasks");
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

/** The done tick of the Completed list: always green (Ulia, 30 Nov), never the accent. */
export const DoneTick: React.FC<{ label: string }> = ({ label }) => (
  <span role="img" aria-label={label} className="grid size-5 shrink-0 place-items-center rounded-pill bg-status-approved-fill text-on-accent">
    <Icon icon={Tick02Icon} size="sm" className="size-3" />
  </span>
);
