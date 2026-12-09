"use client";

import { useEffect, useId, useMemo, useRef, useState, type FC } from "react";
import { Search01Icon, Tick02Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/desact/icon";

import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/desact/popover";
import { cn } from "@/lib/cn";
import { CountryFlag } from "@/components/ui/CountryFlag";
import type { PublicHolidayTemplate } from "@/models/publicHolidays/template";

/** "Afghanistan holidays" → "Afghanistan". Display-only: the stored name is what gets copied onto a new calendar. */
export const templateDisplayName = (template: PublicHolidayTemplate): string =>
  template.name.replace(/\s+holidays$/i, "").trim() || template.name;

type Props = {
  templates: PublicHolidayTemplate[];
  value: string;
  onChange: (templateId: string) => void;
  disabled?: boolean;
  placeholder?: string;
  id?: string;
};

/**
 * Template picker whose trigger turns into the search field when it opens, so the control keeps one
 * border instead of a search box stacked inside a select.
 */
export const PublicHolidayTemplatePicker: FC<Props> = ({
  templates,
  value,
  onChange,
  disabled = false,
  placeholder,
  id,
}) => {
  const t = useTranslations("timeOff");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(
    () => templates.find((template) => template.id === value) ?? null,
    [templates, value],
  );

  useEffect(() => {
    if (open) {
      setQuery("");
      // Opening from the chevron leaves focus wherever it was; put the caret in the field either way.
      inputRef.current?.focus();
    }
  }, [open]);

  /*
   * The list scrolls itself. It is portalled to `<body>`, outside the Radix dialog's scroll-lock shard,
   * so the lock swallows every wheel event over it. Moving it inside the dialog breaks positioning (the
   * content is transformed). The listener is native and non-passive because React's `onWheel` is passive,
   * and `preventDefault` keeps the page from scrolling too.
   */
  useEffect(() => {
    const list = listRef.current;
    if (!open || !list) return;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      list.scrollTop += event.deltaY;
    };

    list.addEventListener("wheel", onWheel, { passive: false });
    return () => list.removeEventListener("wheel", onWheel);
  }, [open]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return templates;

    return templates.filter((template) =>
      [
        template.name,
        template.countryName,
        template.countryCode,
        template.regionName,
        template.regionCode,
        template.languageCode,
        template.description,
      ]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(normalized)),
    );
  }, [templates, query]);

  const select = (templateId: string) => {
    onChange(templateId);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {/*
        * The box is the anchor, not the trigger, and the field inside never unmounts: a trigger would close
        * the list on a click into the field, and swapping the input in on open dropped focus, which Radix
        * read as a dismiss.
        */}
      <PopoverAnchor asChild>
        <div
          ref={boxRef}
          className={cn(
            "flex h-9 w-full items-center gap-2 rounded-control border border-strong bg-card px-3 text-body transition-colors",
            !disabled && "cursor-text hover:bg-subtle",
            disabled && "cursor-not-allowed opacity-50",
            open && "border-accent shadow-focus",
          )}
          onClick={() => !disabled && setOpen(true)}
        >
          {open ? (
            <Icon icon={Search01Icon} size="sm" className="shrink-0 text-tertiary" />
          ) : (
            selected && <CountryFlag countryCode={selected.countryCode} />
          )}

          <input
            id={id}
            ref={inputRef}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            autoComplete="off"
            disabled={disabled}
            /* Closed, the field is a label for the current choice — only the open state is typable. */
            readOnly={!open}
            value={open ? query : selected ? templateDisplayName(selected) : ""}
            placeholder={open ? t("publicHolidays.picker.search") : (placeholder ?? t("publicHolidays.picker.placeholder"))}
            onChange={(event) => setQuery(event.currentTarget.value)}
            /* Not opened on focus: a dialog autofocuses its first field. Only a click or an "open" key opens it. */
            onKeyDown={(event) => {
              if (open || disabled) return;
              if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(event.key)) {
                event.preventDefault();
                setOpen(true);
              }
            }}
            className={cn(
              "h-full min-w-0 flex-1 truncate border-0 bg-transparent p-0 text-body text-primary outline-none",
              "placeholder:text-tertiary disabled:cursor-not-allowed",
              !open && "cursor-pointer",
            )}
          />

          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            aria-label={open ? t("publicHolidays.picker.closeList") : t("publicHolidays.picker.openList")}
            /* Keeps the click from stealing focus off the field before the toggle runs. */
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              event.stopPropagation();
              setOpen((current) => !current);
            }}
            className="flex shrink-0 items-center text-tertiary disabled:cursor-not-allowed"
          >
            <Icon icon={UnfoldMoreIcon} size="sm" />
          </button>
        </div>
      </PopoverAnchor>

      <PopoverContent
        align="start"
        sideOffset={4}
        onOpenAutoFocus={(event) => event.preventDefault()}
        /* Restoring focus to the field on close would trip its onFocus and reopen the list. */
        onCloseAutoFocus={(event) => event.preventDefault()}
        // The search field lives in the anchor, which is "outside" as far as the layer is
        // concerned. Without this, the first click into it dismisses the list.
        onInteractOutside={(event) => {
          if (boxRef.current?.contains(event.target as Node)) event.preventDefault();
        }}
        ref={listRef}
        id={listId}
        role="listbox"
        className="max-h-72 w-[var(--radix-popover-trigger-width)] overflow-y-auto overscroll-contain p-1"
      >
        {filtered.length === 0 ? (
          <p className="px-2 py-6 text-center text-body text-tertiary">
            {t("publicHolidays.picker.none")}
          </p>
        ) : (
          filtered.map((template) => {
            const isSelected = template.id === value;

            return (
              <button
                key={template.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => select(template.id)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-control px-2 py-1.5 text-left text-body transition-colors hover:bg-subtle",
                  isSelected && "bg-subtle",
                )}
              >
                <CountryFlag countryCode={template.countryCode} />
                <span className="min-w-0 flex-1 truncate text-primary">
                  {templateDisplayName(template)}
                </span>
                {isSelected && <Icon icon={Tick02Icon} size="sm" className="flex-none text-secondary" />}
              </button>
            );
          })
        )}
      </PopoverContent>
    </Popover>
  );
};
