"use client";

import * as React from "react";
import { SquareLock02Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import type { SortableApi } from "@/components/utils/SortableRow";
import { cn } from "@/lib/cn";
import { TAG_CLASSES } from "@/lib/theme/tags";
import { pillsThatFit, type FieldLook, type Pill } from "./fieldKinds";
import { DragHandle } from "@/components/ui/SortableList";

/** What is left of the row for the pills once the name and the mark at the end have their places. */
const PILLS_WIDTH = 420;

const Marked: React.FC<{ text: string; find: string }> = ({ text, find }) => {
  const at = find ? text.toLowerCase().indexOf(find.toLowerCase()) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-glyph bg-accent-subtle text-inherit">{text.slice(at, at + find.length)}</mark>
      {text.slice(at + find.length)}
    </>
  );
};

/** Sensitive: a lock that says so. */
export const SensitiveLock: React.FC = () => {
  const t = useTranslations("settings.profileFields");
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span role="img" aria-label={t("sensitive")} className="inline-flex shrink-0 text-accent-text">
          <Icon icon={SquareLock02Icon} className="size-[15px]" />
        </span>
      </TooltipTrigger>
      <TooltipContent>{t("sensitive")}</TooltipContent>
    </Tooltip>
  );
};

const Pills: React.FC<{ pills: Pill[]; many: boolean; find: string }> = ({ pills, many, find }) => {
  const shown = pillsThatFit(pills.map((pill) => pill.label), PILLS_WIDTH);
  const shape = cn(
    "inline-flex h-[26px] items-center gap-1.5 border px-2.5 text-label font-normal whitespace-nowrap",
    many ? "rounded-tag" : "rounded-pill",
  );
  return (
    <span className="flex min-w-0 items-center gap-1.5 overflow-hidden">
      {pills.slice(0, shown).map((pill, index) => (
        <span
          key={index}
          className={cn(shape, "pl-2", pill.color ? cn("border-transparent", TAG_CLASSES[pill.color].chip) : "border-divider bg-card text-secondary")}
        >
          <i aria-hidden className={cn("size-2.5 shrink-0 border border-strong", many ? "rounded-glyph" : "rounded-pill")} />
          <Marked text={pill.label} find={find} />
        </span>
      ))}
      {shown < pills.length && (
        <span className={cn(shape, "border-divider bg-card text-secondary")}>+{pills.length - shown}</span>
      )}
    </span>
  );
};

type FieldRowProps = {
  look: FieldLook;
  required?: boolean;
  hidden?: boolean;
  /** Said at the end of the row: a field noddo made. */
  system?: boolean;
  /** Just added: tinted until the reader has seen it. */
  fresh?: boolean;
  find?: string;
  sortable?: SortableApi;
  /** Opens the field; absent where there is nothing to change. */
  onOpen?: () => void;
};

/** One field of the list. The columns are the opened card's too, so opening a field does not move its name. */
export const FieldRow: React.FC<FieldRowProps> = ({ look, required, hidden, system, fresh, find = "", sortable, onOpen }) => {
  const t = useTranslations("settings.profileFields");
  const end = hidden ? t("hidden") : system ? t("system") : null;
  const row = (
    <span className="flex min-w-0 flex-1 items-center gap-4">
      <span className="flex w-[200px] shrink-0 items-center gap-1.5 text-record text-primary @max-[760px]/page:w-[38%]">
        <span className="flex min-w-0">
          <span className="min-w-0 truncate" title={look.name}><Marked text={look.name} find={find} /></span>
          {required && <RequiredMark className="ml-0.5 shrink-0" />}
        </span>
        {look.sensitive && <SensitiveLock />}
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-2 text-record text-tertiary">
        {look.pills.length > 0 ? (
          <Pills pills={look.pills} many={look.many} find={find} />
        ) : (
          <>
            {look.icon && <Icon icon={look.icon} size="sm" className="shrink-0" />}
            <span className="truncate"><Marked text={look.text} find={find} /></span>
          </>
        )}
      </span>
      {end && <span className="shrink-0 text-right text-label font-normal text-tertiary">{end}</span>}
    </span>
  );
  return (
    <div
      ref={sortable?.setNodeRef}
      style={sortable?.style}
      className={cn("relative -mx-3 flex min-h-11 items-center rounded-control px-3", fresh && "bg-accent-subtle")}
    >
      {sortable && <DragHandle sortable={sortable} name={look.name} className="absolute top-3.5 -left-3.5" />}
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          aria-label={t("openField", { name: look.name })}
          className={cn(
            "flex min-h-11 min-w-0 flex-1 items-center rounded-control text-left outline-none focus-visible:shadow-focus",
            hidden && "opacity-50",
          )}
        >
          {row}
        </button>
      ) : (
        <div className={cn("flex min-w-0 flex-1", hidden && "opacity-50")}>{row}</div>
      )}
    </div>
  );
};
