"use client";

import * as React from "react";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/desact/popover";
import { cn } from "@/lib/cn";

export type SuggestRow = {
  key: string;
  label: React.ReactNode;
  /** The quiet fact beside the label: a country, "6 people". */
  hint?: React.ReactNode;
  icon?: IconSvgElement;
  /** An action rather than a value ("Add … as a new skill"), drawn in the accent. */
  action?: boolean;
  onPick: () => void;
};

/**
 * A field that suggests as one types: the rows under it, the first highlighted, ↑ ↓ to move, Enter to pick, Escape to
 * close. `last` rows sit under a hairline — "Nomad", "Add as a new skill" — and are always offered.
 */
export const SuggestField: React.FC<{
  id?: string;
  value: string;
  onValueChange: (text: string) => void;
  rows: SuggestRow[];
  last?: SuggestRow[];
  placeholder?: string;
  ariaLabel?: string;
  /** Opens with nothing typed too — a picker whose `last` rows make sense before a letter. */
  openWhenEmpty?: boolean;
  onBlur?: () => void;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  inputClassName?: string;
  menuClassName?: string;
}> = ({
  id,
  value,
  onValueChange,
  rows,
  last = [],
  placeholder,
  ariaLabel,
  openWhenEmpty = false,
  onBlur,
  leading,
  trailing,
  inputClassName,
  menuClassName,
}) => {
  const [focused, setFocused] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const listId = React.useId();
  const all = React.useMemo(() => [...rows, ...last], [rows, last]);
  const open = focused && !dismissed && all.length > 0 && (openWhenEmpty || value.trim().length > 0);

  React.useEffect(() => setActive(0), [value, all.length]);

  const pick = (row: SuggestRow | undefined) => {
    if (!row) return;
    row.onPick();
    setDismissed(true);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setDismissed(false);
      setActive((i) => (all.length ? (i + 1) % all.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (all.length ? (i - 1 + all.length) % all.length : 0));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      pick(all[active]);
    } else if (e.key === "Escape" && open) {
      e.stopPropagation();
      setDismissed(true);
    }
  };

  const renderRow = (row: SuggestRow, index: number) => (
    <div
      key={row.key}
      id={`${listId}-${index}`}
      role="option"
      aria-selected={index === active}
      // Picking happens before the field's blur, so the field does not close the menu first.
      onMouseDown={(e) => {
        e.preventDefault();
        pick(row);
      }}
      onMouseEnter={() => setActive(index)}
      className={cn(
        "flex h-8 cursor-default items-center gap-2.5 rounded-control px-2.5 text-body",
        index === active && "bg-accent-subtle",
        row.action ? "text-accent-text" : "text-primary",
      )}
    >
      {row.icon && <Icon icon={row.icon} size="sm" className={row.action ? "text-accent-text" : "text-tertiary"} />}
      <span className="min-w-0 truncate">{row.label}</span>
      {row.hint != null && <span className="ml-auto shrink-0 text-label font-normal text-tertiary">{row.hint}</span>}
    </div>
  );

  return (
    <Popover open={open}>
      <PopoverAnchor asChild>
        <div className="relative">
          {leading && <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">{leading}</span>}
          <Input
            id={id}
            role="combobox"
            aria-label={ariaLabel}
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open ? `${listId}-${active}` : undefined}
            autoComplete="off"
            value={value}
            placeholder={placeholder}
            className={cn(leading && "pl-9", trailing && "pr-9", inputClassName)}
            onChange={(e) => {
              setDismissed(false);
              onValueChange(e.target.value);
            }}
            onFocus={() => {
              setFocused(true);
              setDismissed(false);
            }}
            onBlur={() => {
              setFocused(false);
              onBlur?.();
            }}
            onKeyDown={onKeyDown}
          />
          {trailing && <span className="absolute inset-y-0 right-2 flex items-center">{trailing}</span>}
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
        className={cn("w-(--radix-popover-trigger-width) min-w-[260px] p-1", menuClassName)}
      >
        <div id={listId} role="listbox" className="flex flex-col gap-0.5">
          {rows.map((row, i) => renderRow(row, i))}
          {last.length > 0 && rows.length > 0 && <div className="mx-1 my-0.5 h-px bg-divider" />}
          {last.map((row, i) => renderRow(row, rows.length + i))}
        </div>
      </PopoverContent>
    </Popover>
  );
};
