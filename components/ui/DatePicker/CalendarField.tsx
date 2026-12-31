"use client";

import { useRef, type ReactNode } from "react";
import { Calendar04Icon, Cancel01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/desact/icon";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/desact/popover";
import { cn } from "@/lib/cn";

/** The field's own look: the input and its icons. */
const dateFieldClasses = (invalid: boolean, className?: string) =>
  cn(
    "flex h-9 w-full cursor-text items-center gap-2 rounded-control border border-strong bg-card px-2.5 text-body outline-none transition-[border-color,box-shadow,background-color] duration-(--duration-hover)",
    "hover:bg-subtle focus-within:border-accent focus-within:bg-card focus-within:shadow-focus",
    invalid && "border-danger hover:border-danger",
    className,
  );

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  id?: string;
  disabled: boolean;
  invalid: boolean;
  ariaLabel?: string;
  describedBy?: string;
  placeholder: string;
  className?: string;
  text: string;
  onType: (text: string) => void;
  /** Keeps what was typed if it is an answer, otherwise puts the last value back. */
  settle: () => void;
  /** Escape: what was typed or half picked is dropped. */
  forget: () => void;
  onClosed: () => void;
  /** The focus went somewhere other than the calendar. */
  onLeave?: () => void;
  /** Given only while there is something to clear. */
  onClear?: () => void;
  clearLabel: string;
  /** The calendar. */
  children: ReactNode;
};

/** An input that takes a typed date and opens a calendar under it: the shell of the one-date and the range field. */
export function CalendarField({
  open, setOpen, id, disabled, invalid, ariaLabel, describedBy, placeholder, className, text, onType, settle, forget,
  onClosed, onLeave, onClear, clearLabel, children,
}: Props) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <Popover
      open={open && !disabled}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) onClosed();
      }}
    >
      <PopoverAnchor asChild>
        <div
          ref={anchorRef}
          data-invalid={invalid || undefined}
          onMouseDown={(e) => {
            if (disabled || e.target === inputRef.current) return;
            e.preventDefault();
            inputRef.current?.focus();
            setOpen(!open);
          }}
          className={cn(dateFieldClasses(invalid, className), disabled && "cursor-not-allowed bg-subtle text-disabled")}
        >
          <Icon icon={Calendar04Icon} size="sm" className="shrink-0 text-tertiary" />
          <input
            ref={inputRef}
            id={id}
            type="text"
            autoComplete="off"
            spellCheck={false}
            disabled={disabled}
            aria-label={ariaLabel}
            aria-invalid={invalid || undefined}
            aria-haspopup="dialog"
            aria-describedby={describedBy}
            value={text}
            placeholder={placeholder}
            onChange={(e) => {
              onType(e.target.value);
              if (!open) setOpen(true);
            }}
            onClick={() => !open && setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                settle();
                setOpen(false);
              } else if (e.key === "Escape" && open) {
                e.preventDefault();
                e.stopPropagation();
                forget();
                setOpen(false);
              } else if (e.key === "ArrowDown" && !open) {
                e.preventDefault();
                setOpen(true);
              } else if (e.key === "Tab") {
                settle();
                setOpen(false);
              }
            }}
            onBlur={onLeave && ((e) => {
              const next = e.relatedTarget as Node | null;
              if (next && document.querySelector("[data-slot='calendar']")?.contains(next)) return;
              onLeave();
            })}
            className="h-full min-w-0 flex-1 truncate bg-transparent text-primary outline-none placeholder:text-tertiary disabled:cursor-not-allowed"
          />
          {onClear && !disabled && (
            <button
              type="button"
              tabIndex={-1}
              aria-label={clearLabel}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={(event) => {
                event.stopPropagation();
                onClear();
              }}
              className="shrink-0 rounded-control p-0.5 text-tertiary hover:bg-mist hover:text-secondary"
            >
              <Icon icon={Cancel01Icon} size="sm" />
            </button>
          )}
        </div>
      </PopoverAnchor>

      <PopoverContent
        className="w-auto p-0"
        align="start"
        sideOffset={4}
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          if (e.target instanceof Node && anchorRef.current?.contains(e.target)) e.preventDefault();
        }}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}
