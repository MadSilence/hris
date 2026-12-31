"use client";

import type { FC, KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/desact/icon";
import { CALENDAR_ICONS } from "@/components/modules/publicHolidays/CalendarMark";
import { cn } from "@/lib/cn";
import { HOLIDAY_CALENDAR_ICONS, type HolidayCalendarIcon } from "@/models/publicHolidays/holidayCalendars";

/** The ten icons as one choice: a single stop for Tab, the arrows move the pick. */
export const IconPicker: FC<{
  value: HolidayCalendarIcon | null;
  onChange: (icon: HolidayCalendarIcon) => void;
  labelledBy: string;
  disabled?: boolean;
}> = ({ value, onChange, labelledBy, disabled }) => {
  const t = useTranslations("holidays.icons");
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const count = HOLIDAY_CALENDAR_ICONS.length;
    const next = (index + step + count) % count;
    onChange(HOLIDAY_CALENDAR_ICONS[next]);
    (event.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
  };
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex flex-wrap gap-1 py-0.5">
      {HOLIDAY_CALENDAR_ICONS.map((icon, index) => {
        const picked = icon === value;
        return (
          <button
            key={icon}
            type="button"
            role="radio"
            aria-checked={picked}
            aria-label={t(icon)}
            disabled={disabled}
            tabIndex={picked || (value === null && index === 0) ? 0 : -1}
            onClick={() => onChange(icon)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "flex size-[30px] cursor-pointer items-center justify-center rounded-pill outline-none focus-visible:shadow-focus disabled:cursor-not-allowed",
              picked ? "border-2 border-accent bg-accent-subtle text-accent-text" : "bg-mist text-secondary hover:text-primary",
            )}
          >
            <Icon icon={CALENDAR_ICONS[icon]} size="sm" />
          </button>
        );
      })}
    </div>
  );
};
