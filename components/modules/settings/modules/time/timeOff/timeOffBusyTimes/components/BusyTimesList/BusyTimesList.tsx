"use client";

import type { FC, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon, SquareLock02Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import {
  TimeOffAwayLimit,
  TimeOffBusyTimeBehavior,
  type TimeOffBusyTimeDTO,
} from "@/api/modules/timeOff/timeOffBusyTimes/dto";
import { Icon } from "@/components/desact/icon";
import { SettingsSheet } from "@/components/modules/settings/shared/SettingsSheet";
import { cn } from "@/lib/cn";
import { useBusyTimeWords } from "./useBusyTimeWords";

const COLUMNS = "grid grid-cols-[190px_220px_minmax(0,1fr)_auto_24px] items-center gap-x-4";

const Sheet: FC<{ children: ReactNode; loading?: string }> = ({ children, loading }) => {
  const t = useTranslations("timeOff.busyTimes");
  return (
    <>
      <SettingsSheet
        role={loading ? "status" : undefined}
        aria-label={loading}
        className="overflow-x-auto px-6 pt-3.5 pb-2"
      >
        <div role={loading ? undefined : "table"} aria-label={loading ? undefined : t("tabs.busy")} className="min-w-[760px]">
          <div role={loading ? undefined : "row"} className={cn(COLUMNS, "px-1 py-1.5 pb-2.5 text-hint font-medium text-tertiary")}>
            {(["when", "away", "name"] as const).map((column) => (
              <span key={column} role={loading ? undefined : "columnheader"}>{t(`list.${column}`)}</span>
            ))}
          </div>
          {children}
        </div>
      </SettingsSheet>
      <p className="mt-3.5 text-center text-hint text-tertiary">{t("footnote")}</p>
    </>
  );
};

/** `onOpen` absent: the reader may look and not change, so a row is only read. */
export const BusyTimesList: FC<{ times: TimeOffBusyTimeDTO[]; onOpen?: (time: TimeOffBusyTimeDTO) => void }> = ({ times, onOpen }) => {
  const t = useTranslations("timeOff.busyTimes.list");
  const words = useBusyTimeWords();
  return (
    <Sheet>
      {times.map((one) => {
        const { days, repeats, away, who } = words(one);
        const stops = one.behavior === TimeOffBusyTimeBehavior.Block;
        return (
          <div
            key={one.id}
            role="row"
            className={cn(COLUMNS, "relative min-h-16 border-t border-divider px-1 py-2.5", onOpen && "hover:bg-subtle")}
          >
            <span role="cell" className="flex min-w-0 flex-col">
              <span className="text-record font-semibold text-primary">{days}</span>
              <span className="text-hint text-tertiary">{repeats}</span>
            </span>
            <span role="cell" className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-accent-text">
                <Icon icon={one.awayLimit === TimeOffAwayLimit.Nobody ? SquareLock02Icon : UserGroupIcon} size="sm" />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-record font-semibold text-primary">{away}</span>
                <span className="line-clamp-2 text-hint text-tertiary">{who}</span>
              </span>
            </span>
            <span role="cell" className="min-w-0">
              {onOpen ? (
                <button
                  type="button"
                  onClick={() => onOpen(one)}
                  className="line-clamp-2 cursor-pointer text-left text-body break-words text-secondary outline-none after:absolute after:inset-0 focus-visible:after:shadow-focus"
                >
                  {one.name}
                </button>
              ) : (
                <span className="line-clamp-2 text-body break-words text-secondary">{one.name}</span>
              )}
            </span>
            <span
              role="cell"
              className={cn(
                "inline-flex h-[22px] items-center rounded-tag px-2 text-hint font-medium",
                stops ? "bg-status-declined-bg text-status-declined-text" : "bg-status-pending-bg text-status-pending-text",
              )}
            >
              {t(stops ? "stops" : "warns")}
            </span>
            {onOpen && <Icon icon={ArrowRight01Icon} size="sm" className="justify-self-center text-tertiary" />}
          </div>
        );
      })}
    </Sheet>
  );
};

export const BusyTimesListSkeleton: FC = () => {
  const t = useTranslations("common");
  return (
    <Sheet loading={t("states.loadingShort")}>
      {[0, 1, 2].map((row) => (
        <div key={row} className={cn(COLUMNS, "min-h-16 border-t border-divider px-1")}>
          <span className="shimmer h-4 w-28 rounded-control bg-mist" />
          <span className="flex items-center gap-2.5">
            <span className="shimmer size-8 rounded-pill bg-mist" />
            <span className="shimmer h-4 w-28 rounded-control bg-mist" />
          </span>
          <span className="shimmer h-4 w-44 max-w-full rounded-control bg-mist" />
          <span className="shimmer h-[22px] w-24 rounded-tag bg-mist" />
        </div>
      ))}
    </Sheet>
  );
};
