"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Combobox, type ComboboxOption } from "./Combobox";

type TriggerProps = {
  ref: React.Ref<HTMLButtonElement>;
  onClick: () => void;
  "aria-haspopup": "listbox";
  "aria-expanded": false;
};

export type ButtonComboboxProps = {
  /** The closed button; it takes these props. */
  renderButton: (props: TriggerProps) => React.ReactElement;
  options: ComboboxOption[];
  value?: string | null;
  onPick: (value: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The caller searches; the options are listed as they come. */
  onQueryChange: (query: string) => void;
  /** The search's name and its placeholder. */
  findLabel: string;
  emptyLabel?: string;
  listState?: React.ReactNode;
  onListScroll?: (event: React.UIEvent<HTMLDivElement>) => void;
  /** The open field's own size: its width and the button's height, so the row does not jump. */
  className?: string;
};

/** A button that opens a searchable list: while it is open, the search stands in the button's place. */
export const ButtonCombobox: React.FC<ButtonComboboxProps> = ({
  renderButton,
  value = null,
  onPick,
  open,
  onOpenChange,
  findLabel,
  className,
  ...list
}) => {
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const wasOpen = React.useRef(open);

  // The field that had the focus is gone; a press on something else already moved the focus there.
  React.useEffect(() => {
    if (wasOpen.current && !open && document.activeElement === document.body) buttonRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  if (!open) {
    return renderButton({
      ref: buttonRef,
      onClick: () => onOpenChange(true),
      "aria-haspopup": "listbox",
      "aria-expanded": false,
    });
  }
  return (
    <div className={cn("shrink-0", className)}>
      <Combobox
        {...list}
        open
        onOpenChange={onOpenChange}
        value={value}
        // Picking the chosen one again keeps it.
        clearable={false}
        onChange={(next) => next !== null && onPick(next)}
        findLabel={findLabel}
        aria-label={findLabel}
        className="h-full"
      />
    </div>
  );
};
