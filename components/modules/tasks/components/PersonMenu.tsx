"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue/useDebouncedValue";
import { PersonAvatar } from "@/components/modules/automations/shared/PersonAvatar";
import type { PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { displayName } from "@/models/user/personName";
import { emptySegment, type Segment, type UserRefDTO } from "@/models/segment/Segment";
import { cn } from "@/lib/cn";
import { useOptionalCurrentUserId } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { selfFirst } from "@/components/modules/settings/shared/UserPickerField/selfFirst";

/**
 * "Who does it" as a menu on a name. The trigger is the caller's (passed `asChild`), so the name stays where the window
 * draws it; while the menu is open the trigger turns into the search field, and Enter picks the first match.
 */
export function PersonMenu({
  trigger,
  selectedId,
  onPick,
  align = "start",
  segment,
  include,
  subtitle,
  shows,
  wide = false,
}: {
  trigger: React.ReactElement;
  selectedId?: string | null;
  onPick: (person: PickedUser, row: UserRefDTO) => void;
  align?: "start" | "end";
  /** Whom it searches; everybody active when absent. */
  segment?: Segment;
  /** Extras each row is read with, for `subtitle`. */
  include?: string[];
  /** A second line under the name — "job · team". */
  subtitle?: (person: UserRefDTO) => string | null;
  /** Which of the segment's people are offered — for a status the segment cannot express. */
  shows?: (person: UserRefDTO) => boolean;
  /** As wide as its trigger — a field, not a name. */
  wide?: boolean;
}) {
  const t = useTranslations("tasks");
  const tCommon = useTranslations("common");
  const selfId = useOptionalCurrentUserId();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const debounced = useDebouncedValue(query, 300);
  const everyone = React.useMemo(() => segment ?? emptySegment(), [segment]);
  const { items: found, isLoading } = useSegmentResolve(everyone, open, debounced, include);
  const items = selfFirst(shows ? found.filter(shows) : found, selfId);
  const anchorRef = React.useRef<HTMLSpanElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const listId = React.useId();
  const triggerProps = trigger.props as { id?: string; className?: string };

  React.useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  const pick = (u: UserRefDTO) => {
    close();
    onPick({ id: u.id, firstName: u.firstName, lastName: u.lastName, preferredName: u.preferredName, email: u.email, avatarUrl: u.avatarUrl }, u);
  };

  return (
    <Popover open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
      <PopoverAnchor asChild>
        <span ref={anchorRef} className={wide ? "flex w-full min-w-0" : "inline-flex min-w-0"}>
          {open ? (
            // The field itself turns into the search: no second box inside the menu.
            <span
              className={cn(
                wide ? triggerProps.className : "flex h-8 w-56 items-center gap-2 rounded-control border bg-card px-2",
                "border-accent shadow-focus",
              )}
            >
              <Icon icon={Search01Icon} size="sm" className="flex-none text-tertiary" />
              <input
                ref={inputRef}
                id={triggerProps.id}
                role="combobox"
                aria-expanded={open}
                aria-controls={listId}
                aria-autocomplete="list"
                value={query}
                placeholder={t("menu.searchPeople")}
                onChange={(e) => setQuery(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (items[0]) pick(items[0]);
                  } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    listRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    close();
                  }
                }}
                className="min-w-0 flex-1 bg-transparent text-body text-primary outline-none placeholder:text-tertiary"
              />
            </span>
          ) : (
            <PopoverTrigger asChild>{trigger}</PopoverTrigger>
          )}
        </span>
      </PopoverAnchor>
      <PopoverContent
        align={align}
        className={cn("p-1.5", wide ? "w-(--radix-popover-trigger-width)" : "w-70")}
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          if (e.target instanceof Node && anchorRef.current?.contains(e.target)) e.preventDefault();
        }}
      >
        <div id={listId} ref={listRef} className="max-h-64 overflow-y-auto" role="listbox" aria-label={t("menu.searchPeople")}>
          {isLoading ? (
            <div className="flex justify-center py-4"><NodRing size="md" /></div>
          ) : items.length === 0 ? (
            <p className="px-2.5 py-3 text-body text-tertiary">{t("menu.noMatch")}</p>
          ) : (
            items.map((u, index) => {
              const name = displayName(u) || u.email || "";
              const on = u.id === selectedId;
              const second = subtitle?.(u);
              return (
                <button
                  key={u.id}
                  type="button"
                  role="option"
                  aria-selected={on}
                  onClick={() => pick(u)}
                  onKeyDown={(e) => {
                    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>("button[role=option]");
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      buttons?.[index + 1]?.focus();
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      if (index === 0) inputRef.current?.focus();
                      else buttons?.[index - 1]?.focus();
                    }
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-control px-2.5 text-left text-body outline-none hover:bg-accent-subtle focus-visible:bg-accent-subtle",
                    second ? "py-1.5" : "h-9",
                    on ? "font-medium text-accent-text" : "text-primary",
                  )}
                >
                  <PersonAvatar name={name} avatarUrl={u.avatarUrl} size={second ? 28 : 22} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{u.id === selfId ? tCommon("userPicker.you", { name }) : name}</span>
                    {second && <span className="truncate text-hint font-normal text-tertiary">{second}</span>}
                  </span>
                  {on && <Icon icon={Tick02Icon} size="sm" className="text-accent-text" />}
                </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
