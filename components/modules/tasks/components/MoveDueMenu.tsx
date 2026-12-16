"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Calendar } from "@/components/desact/calendar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/desact/dropdown-menu";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/desact/popover";
import { dateToISO, isoToDate } from "@/lib/date";
import { addDays, nextMondayOf } from "../lib/buckets";
import { useTaskDates } from "../lib/taskDates";

/**
 * Moving a due date: the calendar button a card shows on hover (for `canMoveDue`) and the "Move to" menu: Today ·
 * Tomorrow · Next Monday · Pick a date (Today only: the date is required).
 */
export const MoveDueMenu: React.FC<{
  today: string;
  current: string | null;
  onMove: (dueDate: string) => void;
  /** The button that opens it; the card's calendar button when absent. */
  trigger?: React.ReactElement;
  align?: "start" | "end";
}> = ({ today, current, onMove, trigger, align = "end" }) => {
  const t = useTranslations("tasks");
  const dates = useTaskDates();
  const [picking, setPicking] = React.useState(false);
  const options = [
    { key: "today", label: t("move.today"), date: today, shown: dates.day(today) },
    { key: "tomorrow", label: t("move.tomorrow"), date: addDays(today, 1), shown: dates.day(addDays(today, 1)) },
    { key: "nextMonday", label: t("move.nextMonday"), date: nextMondayOf(today), shown: dates.plain(nextMondayOf(today)) },
  ];

  return (
    <Popover open={picking} onOpenChange={setPicking}>
      <DropdownMenu>
        <PopoverAnchor asChild>
          <DropdownMenuTrigger asChild>
            {trigger ?? <button
              type="button"
              aria-label={t("card.moveDue")}
              onClick={(e) => e.stopPropagation()}
              className="grid size-7 place-items-center rounded-control bg-mist text-secondary outline-none hover:text-primary focus-visible:shadow-focus"
            >
              <Icon icon={Calendar03Icon} size="sm" className="size-3.5" />
            </button>}
          </DropdownMenuTrigger>
        </PopoverAnchor>
        <DropdownMenuContent align={align} className="w-55" onClick={(e) => e.stopPropagation()}>
          <DropdownMenuLabel className="px-2.5 pt-2 pb-1">{t("move.title")}</DropdownMenuLabel>
          <DropdownMenuSeparator className="mx-1.5 mt-0" />
          {options.map((o) => (
            <DropdownMenuItem key={o.key} className="justify-between" onSelect={() => onMove(o.date)}>
              <span>{o.label}</span>
              <span className="text-label font-normal text-tertiary">{o.shown}</span>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator className="mx-1.5" />
          <DropdownMenuItem onSelect={() => setPicking(true)}>
            <Icon icon={Calendar03Icon} size="sm" className="text-tertiary" />
            {t("move.pick")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <PopoverContent className="w-auto p-0" align={align} sideOffset={4} onClick={(e) => e.stopPropagation()}>
        <Calendar
          mode="single"
          selected={current ? isoToDate(current) : undefined}
          defaultMonth={current ? isoToDate(current) : undefined}
          onSelect={(day) => {
            setPicking(false);
            onMove(dateToISO(day));
          }}
          onToday={() => {
            setPicking(false);
            onMove(today);
          }}
        />
      </PopoverContent>
    </Popover>
  );
};
