"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { Building03Icon, Location01Icon, SlidersHorizontalIcon, Tick02Icon, UserMultiple02Icon } from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import type { HolidayWay } from "@/models/publicHolidays/holidayCalendars";

export const WAY_ICONS: Record<HolidayWay, IconSvgElement> = {
  EVERYONE: UserMultiple02Icon,
  BY_OFFICE: Building03Icon,
  BY_COUNTRY: Location01Icon,
  MIX: SlidersHorizontalIcon,
};
const WAYS: HolidayWay[] = ["EVERYONE", "BY_OFFICE", "BY_COUNTRY", "MIX"];

/** The ways a company can give out calendars, one picked. */
export const WayCards: FC<{
  value: HolidayWay;
  onPick: (way: HolidayWay) => void;
  /** A company with no offices is not offered "By office". */
  hasOffices: boolean;
  /** `lg` asks the question for the first time; `md` shows the answer, with a tick. */
  size?: "md" | "lg";
  disabled?: boolean;
}> = ({ value, onPick, hasOffices, size = "md", disabled }) => {
  const t = useTranslations("holidays.way.cards");
  const large = size === "lg";
  const ways = WAYS.filter((way) => way !== "BY_OFFICE" || hasOffices || value === "BY_OFFICE");
  return (
    <div
      role="group"
      aria-label={t("label")}
      className={cn(
        "grid grid-cols-1 @min-[480px]/page:grid-cols-2",
        ways.length === 4 ? "@min-[860px]/page:grid-cols-4" : "@min-[860px]/page:grid-cols-3",
        large ? "gap-3.5" : "gap-3",
      )}
    >
      {ways.map((way) => {
        const on = way === value;
        return (
          <button
            key={way}
            type="button"
            aria-pressed={on}
            disabled={disabled}
            onClick={() => onPick(way)}
            className={cn(
              "relative flex cursor-pointer flex-col items-start border text-left outline-none focus-visible:shadow-focus disabled:cursor-not-allowed",
              "transition-colors duration-(--duration-hover)",
              large ? "gap-4 rounded-panel p-[18px]" : "gap-3 rounded-card p-4",
              on ? "border-accent bg-accent-subtle" : "border-field bg-card hover:border-strong hover:bg-subtle",
            )}
          >
            <span
              className={cn(
                "flex items-center justify-center text-accent-text",
                large ? "size-11 rounded-(--radius-canvas-tool)" : "size-9 rounded-popover",
                on ? "bg-card" : "bg-accent-subtle",
              )}
            >
              <Icon icon={WAY_ICONS[way]} className={cn(large ? "size-[22px]" : "size-5")} />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-card-title text-primary">{t(`${way}.title`)}</span>
              <span className="text-label font-normal text-secondary">{t(`${way}.text`)}</span>
            </span>
            {on && !large && (
              <Icon icon={Tick02Icon} className="absolute top-4 right-4 size-[18px] text-accent-text" />
            )}
          </button>
        );
      })}
    </div>
  );
};
