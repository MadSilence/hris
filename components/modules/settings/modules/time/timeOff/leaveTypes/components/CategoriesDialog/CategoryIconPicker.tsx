"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import type { LeaveTypeIcon } from "@/api/modules/timeOff/leaveTypes/dto";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { cn } from "@/lib/cn";
import { LEAVE_TYPE_ICONS, PICKABLE_LEAVE_TYPE_ICONS } from "../../lib/leaveTypeIcons";

/** A category's round icon; a click offers the others. */
export const CategoryIconPicker: FC<{
  icon: LeaveTypeIcon;
  name: string;
  onPick: (icon: LeaveTypeIcon) => void;
}> = ({ icon, name, onPick }) => {
  const t = useTranslations("timeOff.categories");
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={t("changeIcon", { name })}
          className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-accent-text outline-none hover:bg-accent-muted focus-visible:shadow-focus data-[state=open]:ring-2 data-[state=open]:ring-accent"
        >
          <Icon icon={LEAVE_TYPE_ICONS[icon]} size="sm" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={6} className="grid w-auto grid-cols-6 gap-1.5 p-3">
        {PICKABLE_LEAVE_TYPE_ICONS.map((one) => (
          <button
            key={one}
            type="button"
            aria-label={t(`icons.${one}`)}
            aria-pressed={one === icon}
            onClick={() => {
              setOpen(false);
              if (one !== icon) onPick(one);
            }}
            className={cn(
              "flex size-10 items-center justify-center rounded-control outline-none focus-visible:shadow-focus",
              one === icon ? "bg-accent-subtle text-accent-text" : "text-secondary hover:bg-subtle",
            )}
          >
            <Icon icon={LEAVE_TYPE_ICONS[one]} size="md" />
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
};
