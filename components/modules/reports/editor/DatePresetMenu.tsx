"use client";

import * as React from "react";
import { ArrowDown01Icon, Calendar03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Calendar } from "@/components/desact/calendar";
import { Icon } from "@/components/desact/icon";
import { fieldClasses } from "@/components/desact/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { outsideBounds } from "@/components/ui/DatePicker";
import { cn } from "@/lib/cn";
import { dateToISO, isoToDate, useDateFormatter } from "@/lib/date";

/** A named day in the menu ("End of last month"), or a row after it ("Nothing"). */
export type DatePreset<T extends string> = { value: T; label: string };

/**
 * A day as a menu: the named days, then under a hairline "Pick a date", which turns the same menu into the product's
 * month — never a second field under the first. The trigger says the named day, or the picked date.
 */
export function DatePresetMenu<T extends string>({
  label,
  presets,
  value,
  dateValue,
  date,
  pickLabel,
  after,
  max,
  onPreset,
  onDate,
}: {
  /** What the field is, for a screen reader. */
  label: string;
  presets: DatePreset<T>[];
  value: T;
  /** The preset that means "a date of its own". */
  dateValue: T;
  date: string | null;
  pickLabel: string;
  /** Rows under a second hairline, after "Pick a date" ("Nothing"). */
  after?: DatePreset<T>[];
  max?: string;
  onPreset: (value: T) => void;
  onDate: (iso: string) => void;
}) {
  const formatDate = useDateFormatter();
  const [open, setOpen] = React.useState(false);
  const [picking, setPicking] = React.useState(false);
  const picked = value === dateValue && date ? isoToDate(date) : undefined;
  const shown =
    value === dateValue
      ? date
        ? formatDate(date, { style: "medium" })
        : pickLabel
      : ([...presets, ...(after ?? [])].find((p) => p.value === value)?.label ?? "");

  const choose = (next: T) => {
    setOpen(false);
    onPreset(next);
  };

  const row = (p: DatePreset<T>) => {
    const on = p.value === value;
    return (
      <button
        key={p.value}
        type="button"
        role="menuitemradio"
        aria-checked={on}
        onClick={() => choose(p.value)}
        className={cn(
          "flex h-8 w-full items-center justify-between gap-2.5 rounded-control px-2.5 text-left text-body outline-none",
          "hover:bg-accent-subtle focus-visible:bg-accent-subtle",
          on ? "font-medium text-accent-text" : "text-primary",
        )}
      >
        <span className="min-w-0 truncate">{p.label}</span>
        {on ? <Icon icon={Tick02Icon} size="sm" className="shrink-0 text-accent-text" /> : null}
      </button>
    );
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setPicking(false);
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={label}
          aria-haspopup="menu"
          className={cn(
            fieldClasses,
            "flex h-9 w-full items-center justify-between gap-2 px-3 text-left whitespace-nowrap",
            open && "border-accent shadow-focus",
          )}
        >
          <span className="min-w-0 truncate">{shown}</span>
          <Icon icon={ArrowDown01Icon} size="sm" className="shrink-0 text-tertiary" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className={cn("p-1", picking ? "w-auto" : "w-(--radix-popover-trigger-width)")}
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        {picking ? (
          <Calendar
            mode="single"
            selected={picked}
            defaultMonth={picked}
            isDisabled={max ? outsideBounds(undefined, max) : undefined}
            onSelect={(day) => {
              setOpen(false);
              setPicking(false);
              onDate(dateToISO(day));
            }}
          />
        ) : (
          <div role="menu" aria-label={label} className="flex flex-col gap-0.5">
            {presets.map(row)}
            <div role="separator" className="mx-1.5 my-1 h-px bg-divider" />
            <button
              type="button"
              role="menuitemradio"
              aria-checked={value === dateValue}
              onClick={() => setPicking(true)}
              className={cn(
                "flex h-8 w-full items-center gap-2 rounded-control px-2.5 text-left text-body outline-none",
                "hover:bg-accent-subtle focus-visible:bg-accent-subtle",
                value === dateValue ? "font-medium text-accent-text" : "text-primary",
              )}
            >
              <Icon icon={Calendar03Icon} size="sm" className="shrink-0" />
              {pickLabel}
            </button>
            {after && after.length > 0 ? (
              <>
                <div role="separator" className="mx-1.5 my-1 h-px bg-divider" />
                {after.map(row)}
              </>
            ) : null}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
