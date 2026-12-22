"use client";

import * as React from "react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Checkbox } from "@/components/desact/checkbox";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/desact/dropdown-menu";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

export type BoxOption = { value: number; label: string; hint?: string; icon?: React.ReactNode };
export type BoxCheck = { id: string; label: string; hint?: string; checked: boolean; onChange: (on: boolean) => void };

/** The menu of a box, right under it: its levels from least to most, then the checkboxes, which leave it open. */
export const BoxMenu: React.FC<{
  heading?: string;
  options: readonly BoxOption[];
  value: number;
  onPick: (value: number) => void;
  checks?: readonly BoxCheck[];
  /** The box. */
  children: React.ReactNode;
}> = ({ heading, options, value, onPick, checks = [], children }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
    <DropdownMenuContent align="start" className="w-[280px] rounded-(--radius-canvas-bar) p-1.5">
      {heading && <DropdownMenuLabel>{heading}</DropdownMenuLabel>}
      {options.map((option) => (
        <DropdownMenuItem
          key={option.value}
          role="menuitemradio"
          aria-checked={option.value === value}
          onSelect={() => onPick(option.value)}
          className={cn("h-auto items-center rounded-popover px-3 py-2 whitespace-normal", option.value === value && "bg-accent-subtle")}
        >
          {option.icon}
          <Words label={option.label} hint={option.hint} />
          {option.value === value && <Icon icon={Tick02Icon} size="sm" className="ml-auto text-accent-text" />}
        </DropdownMenuItem>
      ))}
      {options.length > 0 && checks.length > 0 && <DropdownMenuSeparator />}
      {checks.map((check) => (
        <DropdownMenuItem
          key={check.id}
          role="menuitemcheckbox"
          aria-checked={check.checked}
          onSelect={(event) => {
            event.preventDefault();
            check.onChange(!check.checked);
          }}
          className="h-auto items-start rounded-popover px-3 py-2 whitespace-normal"
        >
          <Checkbox checked={check.checked} tabIndex={-1} aria-hidden className="pointer-events-none mt-0.5" />
          <Words label={check.label} hint={check.hint} />
        </DropdownMenuItem>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
);

const Words: React.FC<{ label: string; hint?: string }> = ({ label, hint }) => (
  <span className="flex min-w-0 flex-1 flex-col">
    <span className="text-body font-medium text-primary">{label}</span>
    {hint && <span className="text-hint text-secondary">{hint}</span>}
  </span>
);
