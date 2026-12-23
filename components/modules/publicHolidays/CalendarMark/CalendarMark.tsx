"use client";

import type { FC } from "react";
import {
  AirplaneIcon,
  Briefcase01Icon,
  Building06Icon,
  Calendar03Icon,
  Flag02Icon,
  GiftIcon,
  Globe02Icon,
  StarIcon,
  Sun03Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { cn } from "@/lib/cn";
import type { CalendarRef, HolidayCalendarIcon } from "@/models/publicHolidays/holidayCalendars";

/** The ten icons an own calendar can have. */
export const CALENDAR_ICONS: Record<HolidayCalendarIcon, IconSvgElement> = {
  CALENDAR: Calendar03Icon,
  STAR: StarIcon,
  GLOBE: Globe02Icon,
  SUN: Sun03Icon,
  FLAG: Flag02Icon,
  GIFT: GiftIcon,
  PLANE: AirplaneIcon,
  BRIEFCASE: Briefcase01Icon,
  BUILDING: Building06Icon,
  PEOPLE: UserGroupIcon,
};

const BOX = { 16: "size-4", 18: "size-[18px]", 20: "size-5", 24: "size-6", 32: "size-8", 40: "size-10" } as const;
const GLYPH = { 24: "size-3.5", 32: "size-[18px]", 40: "size-5" } as const;

export type CalendarMarkProps = {
  /** A country's calendar shows its round flag, an own one its icon in a tile. */
  calendar: Pick<CalendarRef, "icon" | "countryCode">;
  size?: keyof typeof BOX;
  className?: string;
};

/** The picture of a calendar wherever it is named. */
export const CalendarMark: FC<CalendarMarkProps> = ({ calendar, size = 18, className }) => {
  if (!calendar.icon && calendar.countryCode) {
    return <CountryFlag countryCode={calendar.countryCode} className={cn(BOX[size], "rounded-pill", className)} />;
  }
  const icon = CALENDAR_ICONS[calendar.icon ?? "CALENDAR"] ?? Calendar03Icon;
  // Beside a line of text a tile would leave the icon too small to tell apart.
  if (size === 16 || size === 18 || size === 20) {
    return <Icon icon={icon} className={cn(BOX[size], "text-accent-text", className)} />;
  }
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-accent-text",
        BOX[size],
        className,
      )}
    >
      <Icon icon={icon} className={GLYPH[size]} />
    </span>
  );
};
