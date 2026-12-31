"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { ArrowDown01Icon, ArrowUp01Icon, Cancel01Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";

import { useFieldDescription } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { fieldClasses } from "@/components/desact/input";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/desact/popover";
import { cn } from "@/lib/cn";
import { FittedNames } from "@/components/ui/FittedNames";

export type ComboboxOption = {
  value: string;
  label: string;
  /** Extra words the search should match — a country code, an alias. Never shown. */
  keywords?: string;
  /** Drawn before the label: a flag, an icon. */
  icon?: React.ReactNode;
  /** Drawn in place of the label, in the list and in the closed field: the value's own status chip or tag. */
  chip?: React.ReactNode;
  /** A quiet note after the label, for what the choice implies. */
  hint?: string;
  /** A second line under the label, for an option that is told apart by it. */
  description?: string;
  /** Drawn after the label and its hint — a "Custom" tag. */
  trailing?: React.ReactNode;
  /** The heading the option sits under. Groups keep first-seen order. */
  group?: string;
  /** Indent steps, for a tree read as a list — a department under its parent. */
  depth?: number;
  /** Listed but not choosable; the hint says why. */
  disabled?: boolean;
  /** A hairline above it — sections of a list that have no headings. */
  dividerBefore?: boolean;
  /** "Not set", "Same as the company": kept under a hairline at the bottom of the list whatever is typed. */
  special?: boolean;
  /** One of too many to scroll through: listed only once something is typed, or while it is the chosen one. */
  searchOnly?: boolean;
};

/** Lower case, accents off: "Zürich" is found by "zur". */
const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase();

const matches = (option: ComboboxOption, query: string): boolean => {
  const q = fold(query.trim());
  if (!q) return true;
  return fold(option.label).includes(q) || (option.keywords ? fold(option.keywords).includes(q) : false);
};

/**
 * The label with the typed letters in bold. Folding keeps the length for Latin and Cyrillic letters, so the match's
 * place in the folded label is its place in the label.
 */
export const HighlightedLabel: React.FC<{ text: string; query: string }> = ({ text, query }) => {
  const q = fold(query.trim());
  const folded = fold(text);
  const at = q && folded.length === text.length ? folded.indexOf(q) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span className="font-semibold text-primary">{text.slice(at, at + q.length)}</span>
      {text.slice(at + q.length)}
    </>
  );
};

/**
 * The list's scrollbar: a thumb with no arrows, visible only while the list is moving. Chromium and Safari draw it
 * from the `::-webkit-scrollbar` parts; Firefox keeps its own thin overlay bar, which already behaves this way. A
 * scrollbar part ignores CSS transitions, so the fade is driven from script through `--thumb-alpha`.
 */
const AUTOHIDE_SCROLLBAR = cn(
  "[&::-webkit-scrollbar]:w-2.5 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-track]:bg-transparent",
  "[&::-webkit-scrollbar-thumb]:rounded-pill [&::-webkit-scrollbar-thumb]:border-2",
  "[&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent",
  "[&::-webkit-scrollbar-thumb]:bg-clip-padding",
  "[&::-webkit-scrollbar-thumb]:bg-[color-mix(in_srgb,var(--border-strong)_calc(var(--thumb-alpha,0)*100%),transparent)]",
);

const SCROLLBAR_LINGER_MS = 600;
const SCROLLBAR_FADE_MS = 500;

/** Shows the thumb while the list moves; once it has been still for a moment, fades it out. */
const showScrollbarWhileScrolling = (event: React.UIEvent<HTMLElement>) => {
  const list = event.currentTarget;
  window.clearTimeout(Number(list.dataset.scrollTimer));
  window.cancelAnimationFrame(Number(list.dataset.fadeFrame));
  list.style.setProperty("--thumb-alpha", "1");
  list.dataset.scrollTimer = String(
    window.setTimeout(() => {
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min((now - start) / SCROLLBAR_FADE_MS, 1);
        list.style.setProperty("--thumb-alpha", String((1 - progress) ** 2));
        if (progress < 1) list.dataset.fadeFrame = String(window.requestAnimationFrame(step));
      };
      list.dataset.fadeFrame = String(window.requestAnimationFrame(step));
    }, SCROLLBAR_LINGER_MS),
  );
};

type ComboboxBaseProps = {
  options: ComboboxOption[];
  /** The field's own text while nothing is chosen — "Select a field". */
  placeholder?: string;
  /** What the open field asks for — "Find a country". "Find" unless given. */
  findLabel?: string;
  /** The muted row when nothing matches; "Nothing found" unless the caller has a better sentence. */
  emptyLabel?: string;
  id?: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  /** Classes for the open list — a width the trigger's would cut short. */
  listClassName?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** `md` is the form field; `sm` the compact one inside a condition card. */
  size?: "sm" | "md";
  /** In place of the options: a loading ring, or "We couldn't load the list" with Try again. */
  listState?: React.ReactNode;
  /** Called as the list scrolls — the next page of a long list. */
  onListScroll?: (event: React.UIEvent<HTMLDivElement>) => void;
  /** A hairline between one group and the next — a list whose first group is a shortcut into the rest. */
  groupDividers?: boolean;
  /** A row pinned under the list, past a hairline ("Pick a date"); `accent` for one that makes something new. */
  footer?: { label: string; onSelect: () => void; icon?: React.ReactNode; accent?: boolean } | null;
  /** The text the closed field shows, over the chosen label — a value the options do not list. */
  displayLabel?: string | null;
  /** The caller does the searching (people, on the server): the options are listed as they come. */
  onQueryChange?: (query: string) => void;
  /** With nothing chosen, the option a long list opens on, one row below the top. */
  startAt?: string;
  /** The reader may not change the value: the field reads as it is, never opens, and a press calls this to say why. */
  onLocked?: () => void;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export type ComboboxProps = ComboboxBaseProps &
  (
    | {
        multiple?: false;
        value: string | null;
        onChange: (value: string | null) => void;
        /** Choosing the chosen option again clears it. Off where the field must hold a value. */
        clearable?: boolean;
      }
    | {
        multiple: true;
        value: string[];
        onChange: (value: string[]) => void;
        clearable?: never;
        /** The picks as tags inside the field, each with its ×. Off, the closed field reads the picks as one line. */
        chips?: boolean;
      }
  );

/**
 * A dropdown that is its own search: the field is the input. The popover is anchored and not modal — a modal one
 * traps focus in the list, and focus must stay in the field (rows prevent mousedown too).
 */
export const Combobox: React.FC<ComboboxProps> = (props) => {
  const {
    options,
    placeholder,
    findLabel,
    emptyLabel,
    id,
    disabled,
    invalid,
    className,
    listClassName,
    "aria-label": ariaLabel,
    "aria-labelledby": labelledBy,
    size = "md",
    listState,
    onListScroll,
    groupDividers = false,
    footer,
    displayLabel,
    onQueryChange,
    startAt,
    onLocked,
    defaultOpen = false,
    open: openFromOutside,
    onOpenChange,
  } = props;
  const t = useTranslations("common");
  const describedBy = useFieldDescription();
  const [openInside, setOpenInside] = React.useState(defaultOpen);
  const open = (openFromOutside ?? openInside) && !disabled && !onLocked;
  const [query, setQueryInside] = React.useState("");
  const setQuery = (next: string) => {
    setQueryInside(next);
    if (next !== query) onQueryChange?.(next);
  };
  const [active, setActive] = React.useState(-1);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const anchorRef = React.useRef<HTMLDivElement>(null);
  // State, not a ref: the popover puts the list on the page after the opening render, and the scroll waits for it.
  const [list, setList] = React.useState<HTMLDivElement | null>(null);
  const listId = React.useId();

  // Opened from outside (a filter's "Add a condition"), the field takes the focus, or the keys go nowhere.
  React.useEffect(() => {
    if (openFromOutside && !disabled && document.activeElement !== inputRef.current) inputRef.current?.focus();
  }, [openFromOutside, disabled]);

  const setOpen = (next: boolean) => {
    if (onLocked) return;
    setOpenInside(next);
    onOpenChange?.(next);
    if (!next) setQuery("");
  };

  const chosen: string[] = props.multiple ? props.value : props.value == null ? [] : [props.value];
  const isChosen = (value: string) => chosen.includes(value);
  const chosenOptions = options.filter((o) => isChosen(o.value));
  const shown =
    displayLabel ?? (chosenOptions.length ? chosenOptions.map((o) => o.label).join(", ") : null);
  const single = !props.multiple ? (chosenOptions[0] ?? null) : null;
  const chips = props.multiple === true && props.chips === true && chosenOptions.length > 0;
  // Several picks in a closed field: the names that fit, then "+N"; open, the field is the search again.
  // A pick with a chip of its own is drawn the same way.
  const fitted =
    !chips && !open && displayLabel == null && chosenOptions.length > 0 && (props.multiple === true || Boolean(single?.chip));
  const unpick = (value: string) => {
    if (props.multiple) props.onChange(props.value.filter((v) => v !== value));
  };

  const searchedOutside = onQueryChange !== undefined;
  const covered = listState != null;
  const chosenKey = chosen.join("\n");
  const visible = React.useMemo(
    () =>
      covered
        ? []
        : options.filter(
            (o) =>
              !o.special &&
              (!o.searchOnly || query.trim() !== "" || chosenKey.split("\n").includes(o.value)) &&
              (searchedOutside || matches(o, query)),
          ),
    [options, query, covered, searchedOutside, chosenKey],
  );
  const specials = React.useMemo(() => options.filter((o) => o.special), [options]);
  const choosable = [...visible, ...specials].filter((o) => !o.disabled);
  // Results that arrive after the typing move the highlight to the first of them; a next page does not.
  const firstFound = searchedOutside ? visible[0]?.value : undefined;

  // Opening, and every keystroke, highlights the chosen option when it is listed, otherwise the first one. A special
  // choice that does not match what is typed is never highlighted by itself, so Enter cannot pick it by accident.
  React.useEffect(() => {
    if (!open) return;
    const listed = (value: (o: ComboboxOption) => boolean) => (query ? -1 : choosable.findIndex(value));
    const picked = listed((o) => isChosen(o.value));
    const at = picked >= 0 ? picked : listed((o) => o.value === startAt);
    // Enter on "nether" is the Netherlands, not the Caribbean Netherlands listed above it.
    const typed = fold(query.trim());
    const begins = typed && !searchedOutside ? choosable.findIndex((o) => !o.special && fold(o.label).startsWith(typed)) : -1;
    const first = begins >= 0 ? begins : choosable.findIndex((o) => !o.special || (query !== "" && matches(o, query)));
    setActive(at >= 0 ? at : first);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on opening, on a new query and on its results
  }, [open, query, firstFound]);

  const activeOption = active >= 0 ? choosable[active] : undefined;
  const optionId = (value: string) => `${listId}-${value}`;

  React.useEffect(() => {
    if (!open || !list || !activeOption) return;
    const row = list.querySelector<HTMLElement>(`[id="${CSS.escape(optionId(activeOption.value))}"]`);
    row?.scrollIntoView?.({ block: "nearest" });
    if (row && !query && !chosen.length && activeOption.value === startAt) {
      list.scrollTop = row.offsetTop - list.offsetTop - row.offsetHeight;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the row follows the highlight
  }, [open, list, activeOption?.value]);

  const pick = (option: ComboboxOption) => {
    if (option.disabled) return;
    if (props.multiple) {
      props.onChange(
        props.value.includes(option.value) ? props.value.filter((v) => v !== option.value) : [...props.value, option.value],
      );
      setQuery("");
      return;
    }
    const clearable = props.clearable ?? true;
    props.onChange(clearable && option.value === props.value ? null : option.value);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (onLocked) {
      if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        onLocked();
      }
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      if (!choosable.length) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => (a < 0 ? (step > 0 ? 0 : choosable.length - 1) : (a + step + choosable.length) % choosable.length));
    } else if (e.key === "Enter") {
      if (open && activeOption) {
        e.preventDefault();
        pick(activeOption);
      } else if (!open) {
        e.preventDefault();
        setOpen(true);
      }
    } else if (e.key === "Escape") {
      // Closing restores the last value. A closed field lets Esc through to the dialog it sits in.
      if (open) {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
      }
    } else if (e.key === "Tab") {
      if (open) setOpen(false);
    } else if (e.key === "Backspace" && chips && query === "") {
      // Backspace in an empty field takes the last tag off.
      unpick(chosenOptions[chosenOptions.length - 1].value);
    }
  };

  const groups = React.useMemo(() => {
    const map = new Map<string, ComboboxOption[]>();
    for (const o of visible) map.set(o.group ?? "", [...(map.get(o.group ?? "") ?? []), o]);
    return [...map.entries()];
  }, [visible]);

  const row = (o: ComboboxOption) => {
    const isActive = activeOption?.value === o.value;
    return (
      <div
        key={o.value}
        id={optionId(o.value)}
        role="option"
        aria-selected={isChosen(o.value)}
        aria-disabled={o.disabled || undefined}
        data-highlighted={isActive || undefined}
        onMouseDown={(e) => e.preventDefault()}
        onMouseMove={() => {
          if (o.disabled) return;
          const at = choosable.indexOf(o);
          if (at !== active) setActive(at);
        }}
        onClick={() => pick(o)}
        style={o.depth ? { paddingLeft: `${0.5 + o.depth * 0.75}rem` } : undefined}
        className={cn(
          "flex min-h-8 cursor-default items-center gap-2 rounded-control px-2 py-1.5 text-body text-primary select-none",
          isActive && "bg-accent-subtle",
          o.disabled && "text-tertiary",
        )}
      >
        {o.icon}
        {o.chip ?? (
          <span className={cn("truncate", o.description && "flex min-w-0 flex-col font-medium")}>
            {o.description ? <span className="truncate"><HighlightedLabel text={o.label} query={query} /></span> : <HighlightedLabel text={o.label} query={query} />}
            {o.description && <span className="truncate text-label font-normal text-tertiary">{o.description}</span>}
          </span>
        )}
        {o.hint && <span className="ml-2 shrink-0 text-hint text-tertiary">{o.hint}</span>}
        {o.trailing}
        <Icon
          icon={Tick02Icon}
          size="sm"
          className={cn("ml-auto shrink-0 text-accent", isChosen(o.value) ? "opacity-100" : "opacity-0")}
        />
      </div>
    );
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div
          ref={anchorRef}
          onMouseDown={(e) => {
            // A press on the chevron or the padding still lands in the field.
            if (disabled || e.target === inputRef.current) return;
            e.preventDefault();
            inputRef.current?.focus();
            setOpen(!open);
          }}
          onClick={onLocked}
          data-state={open ? "open" : "closed"}
          className={cn(
            fieldClasses,
            "flex cursor-text items-center gap-2",
            size === "md" ? "h-9 px-3" : "h-7 gap-1.5 pr-2 pl-2.5 text-label",
            chips && "h-auto min-h-9 flex-wrap gap-1.5 py-1 pl-1.5",
            "focus-within:border-accent focus-within:shadow-focus",
            invalid && "border-danger hover:border-danger",
            disabled && "cursor-not-allowed border-field bg-subtle text-disabled hover:bg-subtle",
            className,
          )}
        >
          {open && !chips && <Icon icon={Search01Icon} size="sm" className={cn("shrink-0 text-tertiary", size === "sm" && "size-3")} />}
          {!open && single?.icon}
          {chips &&
            chosenOptions.map((o) => (
              <span
                key={o.value}
                className="inline-flex h-6 max-w-full items-center gap-1 rounded-tag bg-mist pr-1 pl-2 text-hint font-medium text-secondary"
              >
                <span className="truncate">{o.label}</span>
                {!disabled && (
                  <button
                    type="button"
                    aria-label={t("actions.removeNamed", { label: o.label })}
                    onMouseDown={(e) => {
                      // The tag's own press: the field neither takes it nor toggles its list.
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      unpick(o.value);
                    }}
                    className="inline-flex shrink-0 items-center justify-center rounded-pill text-tertiary outline-none hover:text-secondary focus-visible:shadow-focus"
                  >
                    <Icon icon={Cancel01Icon} size="sm" className="size-3" />
                  </button>
                )}
              </span>
            ))}
          {fitted && (
            <FittedNames
              labels={chosenOptions.map((o) => o.label)}
              chips={chosenOptions.some((o) => o.chip) ? chosenOptions.map((o) => o.chip ?? o.label) : undefined}
              className="flex-1 text-primary"
            />
          )}
          <input
            ref={inputRef}
            id={id}
            type="text"
            role="combobox"
            autoComplete="off"
            spellCheck={false}
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-autocomplete="list"
            aria-activedescendant={open && activeOption ? optionId(activeOption.value) : undefined}
            aria-label={ariaLabel}
            aria-labelledby={labelledBy}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            disabled={disabled}
            readOnly={onLocked !== undefined}
            value={open || chips || fitted ? query : (shown ?? "")}
            placeholder={
              chips || fitted ? undefined : open ? (findLabel ?? t("searchableSelect.find")) : (placeholder ?? t("actions.select"))
            }
            onChange={(e) => {
              setQuery(e.target.value);
              if (!open) setOpen(true);
            }}
            onClick={() => {
              if (!open) setOpen(true);
            }}
            onFocus={() => {
              if (!open) setOpen(true);
            }}
            onBlur={(e) => {
              const next = e.relatedTarget as Node | null;
              if (open && !(next && list?.contains(next))) setOpen(false);
            }}
            onKeyDown={onKeyDown}
            className={cn(
              "h-full min-w-0 flex-1 truncate bg-transparent text-primary outline-none placeholder:text-tertiary",
              chips && "h-6 min-w-12",
              fitted && "w-0 flex-none",
              "disabled:cursor-not-allowed disabled:text-disabled",
            )}
          />
          <Icon icon={open ? ArrowUp01Icon : ArrowDown01Icon} size="sm" className={cn("shrink-0 text-tertiary", size === "sm" && "size-3")} />
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className={cn("w-[var(--radix-popover-trigger-width)] min-w-64 p-0", listClassName)}
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          // A press back in the field is the field's own (it toggles the list).
          if (e.target instanceof Node && anchorRef.current?.contains(e.target)) e.preventDefault();
        }}
      >
        <div
          ref={setList}
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
          aria-multiselectable={props.multiple || undefined}
          onScroll={(e) => {
            showScrollbarWhileScrolling(e);
            onListScroll?.(e);
          }}
          className={cn("max-h-80 overflow-y-auto p-1", specials.length > 0 && "scroll-pb-12", AUTOHIDE_SCROLLBAR)}
        >
          {listState ??
            (visible.length === 0 ? (
              <div className="px-2 py-1.5 text-body text-tertiary">{emptyLabel ?? t("searchableSelect.empty")}</div>
            ) : (
              groups.map(([group, items], at) => (
                <div key={group || "_"} role="group" aria-label={group || undefined}>
                  {groupDividers && at > 0 ? <div role="separator" className="mx-1 my-1 border-t border-divider" /> : null}
                  {group && <p className="px-2 pt-2 pb-1 text-hint font-medium text-tertiary">{group}</p>}
                  {items.map((o, i) => (
                    <React.Fragment key={o.value}>
                      {o.dividerBefore && (at > 0 || i > 0) ? <div role="separator" className="mx-1 my-1 border-t border-divider" /> : null}
                      {row(o)}
                    </React.Fragment>
                  ))}
                </div>
              ))
            ))}
          {specials.length > 0 && (
            <div className="sticky -bottom-1 -mx-1 mt-1 -mb-1 border-t border-divider bg-overlay p-1">{specials.map(row)}</div>
          )}
        </div>
        {footer && (
          <div className="border-t border-divider p-1">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                footer.onSelect();
                setOpen(false);
              }}
              className={cn(
                "flex min-h-8 w-full items-center rounded-control px-2 py-1.5 text-left text-body hover:bg-accent-subtle focus-visible:bg-accent-subtle focus-visible:outline-none",
                footer.icon && "gap-3",
                footer.accent && "font-medium text-accent-text",
              )}
            >
              {footer.icon}
              {footer.label}
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};
