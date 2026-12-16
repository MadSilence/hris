"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { SearchBox } from "@/components/ui/SearchBox";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue/useDebouncedValue";
import { PersonAvatar } from "@/components/modules/automations/shared/PersonAvatar";
import type { PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { displayName } from "@/models/user/personName";
import { emptySegment, type Segment, type UserRefDTO } from "@/models/segment/Segment";
import { cn } from "@/lib/cn";

/**
 * "Who does it" as a menu on a name: a search on top, people with their faces below. The trigger is the caller's
 * (passed `asChild`), so the name stays where the window draws it.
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
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const debounced = useDebouncedValue(query, 300);
  const everyone = React.useMemo(() => segment ?? emptySegment(), [segment]);
  const { items: found, isLoading } = useSegmentResolve(everyone, open, debounced, include);
  const items = shows ? found.filter(shows) : found;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align={align} className={cn("p-1.5", wide ? "w-(--radix-popover-trigger-width)" : "w-70")}>
        <div className="pb-1">
          <SearchBox searchIn="people" value={query} onChange={setQuery} fullWidth />
        </div>
        <div className="max-h-64 overflow-y-auto" role="listbox" aria-label={t("menu.searchPeople")}>
          {isLoading ? (
            <div className="flex justify-center py-4"><NodRing size="md" /></div>
          ) : items.length === 0 ? (
            <p className="px-2.5 py-3 text-body text-tertiary">{t("menu.noMatch")}</p>
          ) : (
            items.map((u) => {
              const name = displayName(u) || u.email || "";
              const on = u.id === selectedId;
              const second = subtitle?.(u);
              return (
                <button
                  key={u.id}
                  type="button"
                  role="option"
                  aria-selected={on}
                  onClick={() => {
                    setOpen(false);
                    setQuery("");
                    onPick({ id: u.id, firstName: u.firstName, lastName: u.lastName, preferredName: u.preferredName, email: u.email, avatarUrl: u.avatarUrl }, u);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-control px-2.5 text-left text-body outline-none hover:bg-accent-subtle focus-visible:bg-accent-subtle",
                    second ? "py-1.5" : "h-9",
                    on ? "font-medium text-accent-text" : "text-primary",
                  )}
                >
                  <PersonAvatar name={name} avatarUrl={u.avatarUrl} size={second ? 28 : 22} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{name}</span>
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
