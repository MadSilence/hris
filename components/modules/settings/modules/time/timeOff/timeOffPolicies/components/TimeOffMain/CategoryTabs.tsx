"use client";

import type { FC } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import type { LeaveType } from "@/models/timeOff";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { Icon } from "@/components/desact/icon";
import { SettingsTabs } from "@/components/modules/settings/shared/SettingsSheet";
import { LEAVE_TYPE_ICONS } from "@/components/modules/settings/modules/time/timeOff/leaveTypes/lib/leaveTypeIcons";
import { useDisplayLocale } from "@/lib/date";
import { cn } from "@/lib/cn";

/** More tabs than this do not fit over the list; the rest wait under "More". */
const SHOWN = 5;

export const categoryHref = (id: string) => `/settings/time/leave-type?category=${id}`;

/** The categories as tabs, in the order set for them. */
export const CategoryTabs: FC<{ types: LeaveType[]; current: string; countOf: (id: string) => number }> = ({
  types,
  current,
  countOf,
}) => {
  const t = useTranslations("timeOff.main");
  const number = new Intl.NumberFormat(useDisplayLocale());
  // One category over the limit takes no more room than "More" would.
  const shown = types.length <= SHOWN + 1 ? types : types.slice(0, SHOWN);
  const rest = types.slice(shown.length);
  const inRest = rest.find((one) => one.id === current);
  return (
    <div className="flex min-w-0 flex-wrap items-center justify-center gap-1">
      <SettingsTabs
        label={t("categories")}
        current={current}
        tabs={shown.map((one) => ({
          id: one.id,
          label: one.name,
          href: categoryHref(one.id),
          count: countOf(one.id),
          icon: LEAVE_TYPE_ICONS[one.icon],
        }))}
      />
      {rest.length > 0 ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              "flex h-9 items-center gap-2 rounded-pill px-4 text-body font-medium outline-none focus-visible:shadow-focus",
              inRest ? "bg-accent-subtle text-accent-text" : "text-secondary hover:bg-subtle hover:text-primary",
            )}
          >
            {inRest ? <Icon icon={LEAVE_TYPE_ICONS[inRest.icon]} size="sm" /> : null}
            {inRest ? inRest.name : t("more")}
            <span className="font-normal text-tertiary tabular-nums">{number.format(inRest ? countOf(inRest.id) : rest.length)}</span>
            <Icon icon={ArrowDown01Icon} size="sm" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-65">
            {rest.map((one) => (
              <DropdownMenuItem key={one.id} asChild>
                <Link href={categoryHref(one.id)} replace scroll={false}>
                  <Icon icon={LEAVE_TYPE_ICONS[one.icon]} size="sm" />
                  <span className="min-w-0 flex-1 truncate">{one.name}</span>
                  <span className="text-tertiary tabular-nums">{number.format(countOf(one.id))}</span>
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
};
