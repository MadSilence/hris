"use client";

import * as React from "react";
import { MoreHorizontalIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/desact/dropdown-menu";
import { cn } from "@/lib/cn";

/** The kebab menu. One icon, one size, one set of rules. */
export const RowActionsMenu: React.FC<{
  children: React.ReactNode;
  /** Named for what the row is, e.g. "Role actions". Required: the trigger is icon-only. */
  label: string;
  align?: "start" | "end";
  className?: string;
  /** Busy while one of its actions sends. A row whose actions are all unavailable has no menu instead — nothing is shown disabled. */
  disabled?: boolean;
  title?: string;
  /** For a kebab inside a clickable row, where the click must not also open the row. */
  stopPropagation?: boolean;
  /**
   * Called as the menu closes, before focus goes back to the kebab — `event.preventDefault()` keeps it where an item
   * just put it (an inline rename's field, which otherwise shows but takes no typing).
   */
  onCloseAutoFocus?: (event: Event) => void;
  /** `secondary`: the outlined trigger of a page header; a row keeps the ghost. */
  trigger?: "ghost" | "secondary";
}> = ({
  children,
  label,
  align = "end",
  className,
  disabled,
  title,
  stopPropagation,
  onCloseAutoFocus,
  trigger = "ghost",
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild disabled={disabled}>
      {/* `label` is required on purpose: an icon-only button without `aria-label` is unlabelled to a screen reader. */}
      <Button
        type="button"
        variant={trigger}
        size={trigger === "secondary" ? "icon" : "icon-sm"}
        className={
          trigger === "secondary"
            ? "disabled:opacity-40"
            : "text-secondary hover:bg-subtle hover:text-primary disabled:opacity-40"
        }
        aria-label={label}
        disabled={disabled}
        title={title}
        onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
      >
        <Icon icon={MoreHorizontalIcon} size="sm" />
      </Button>
    </DropdownMenuTrigger>

    {/*
      The content is portalled, but React still bubbles its clicks up the component tree — through the row. Stopping
      them only on the trigger let "Archive" open the confirm dialog and then the row behind it.
    */}
    <DropdownMenuContent
      align={align}
      className={cn("min-w-[210px]", className)}
      onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
      onCloseAutoFocus={onCloseAutoFocus}
    >
      {children}
    </DropdownMenuContent>
  </DropdownMenu>
);

// The item's shape is the menu's own: no padding here.
const ITEM_CLASS = "cursor-pointer";

/** An ordinary item. The icon is required: a menu whose icons stop halfway reads as a rendering fault. */
export const RowAction: React.FC<{
  icon: React.ReactNode;
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
  /** The id of a {@link RowActionHint} saying why the item is disabled. */
  describedBy?: string;
}> = ({ icon, children, onClick, disabled, title, describedBy }) => (
  <DropdownMenuItem
    onClick={disabled ? undefined : onClick}
    disabled={disabled}
    title={title}
    aria-describedby={describedBy}
    className={ITEM_CLASS}
  >
    {icon}
    {children}
  </DropdownMenuItem>
);

/**
 * The destructive item: a separator above it and `variant="destructive"`.
 *
 * **The separator carries as much meaning as the colour**: "past this line it is permanent". Archive is reversible, so
 * it is an ordinary {@link RowAction} with no separator.
 */
export const RowActionDestructive: React.FC<{
  icon: React.ReactNode;
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
  describedBy?: string;
}> = ({ icon, children, onClick, disabled, title, describedBy }) => (
  <>
    <DropdownMenuSeparator />
    <DropdownMenuItem
      variant="destructive"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      title={title}
      aria-describedby={describedBy}
      className={ITEM_CLASS}
    >
      {icon}
      {children}
    </DropdownMenuItem>
  </>
);

/** The hairline between two groups of ordinary items — the destructive group brings its own. */
export const RowActionSeparator: React.FC = () => <DropdownMenuSeparator />;

/**
 * Why the items above it are shown disabled. A line in the menu, not a tooltip: a disabled item takes no pointer, so
 * a tooltip on it would never open.
 */
export const RowActionHint: React.FC<{ id: string; children: React.ReactNode }> = ({
  id,
  children,
}) => (
  <p id={id} className="max-w-64 px-2 py-1 text-hint whitespace-normal text-tertiary">
    {children}
  </p>
);
