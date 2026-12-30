"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, ArrowUp01Icon, Cancel01Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useFieldDescription } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/desact/popover";
import { cn } from "@/lib/cn";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { emptySegment, type UserRefDTO } from "@/models/segment/Segment";
import { useQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { NodRing } from "@/components/desact/nod";
import { Illustration } from "@/components/illustrations";
import { displayName, initialsOf } from "@/models/user/personName";
import { useOptionalCurrentUserId } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { selfFirst } from "./selfFirst";

export type PickedUser = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  /** What the person goes by in place of the first name; the name shown is `displayName`. */
  preferredName?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
};

type Props = {
  value: PickedUser | null;
  onChange: (user: PickedUser | null) => void;
  placeholder?: string;
  allowClear?: boolean;
  disabled?: boolean;
  id?: string;
  /** The field's name where no `<label>` points at `id`. */
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  /**
   * A read route that answers `?q=` with people, used instead of the directory's search — for a picker an ordinary
   * employee must be able to use whatever their directory rights (the Nominate Peers page).
   */
  searchPath?: string;
  /** A grey word after a name in the list — "· on leave until 4 Jan"; null for none. */
  noteFor?: (userId: string) => string | null;
  /** 40 high with a bigger avatar, for a window with one field. */
  tall?: boolean;
  /** The job in grey after the name in the list. */
  withJob?: boolean;
};

/** People from a scoped read route ({@code searchPath}), one page: the route caps what it answers. */
function usePathSearch(path: string | undefined, open: boolean, q: string) {
  const { internalApiClient } = useAppDataContext();
  const term = q.trim().length >= 2 ? q.trim() : "";
  const query = useQuery<UserRefDTO[]>({
    queryKey: ["USER_PICKER_SEARCH", path, term],
    queryFn: () => internalApiClient.get<UserRefDTO[]>(term ? `${path}?q=${encodeURIComponent(term)}` : path ?? ""),
    enabled: Boolean(path) && open,
  });
  return { items: query.data ?? [], isLoading: query.isLoading, isError: query.isError, isPlaceholderData: false };
}

const JOB = ["job"];
const jobOf = (u: UserRefDTO): string | undefined => (u.extras?.job as { name?: string } | undefined)?.name;

export function UserPickerField({
  value,
  onChange,
  placeholder,
  allowClear = true,
  disabled,
  id,
  "aria-label": ariaLabel,
  "aria-invalid": invalid,
  searchPath,
  noteFor,
  tall = false,
  withJob = false,
}: Props) {
  const t = useTranslations("common");
  const describedBy = useFieldDescription();
  const selfId = useOptionalCurrentUserId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debounced = useDebouncedValue(query, 300);

  const directory = useSegmentResolve(emptySegment(), open && !searchPath, debounced, withJob ? JOB : undefined);
  const scoped = usePathSearch(searchPath, open, debounced);
  const { items: found, isLoading, isError, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage } = searchPath
    ? { ...scoped, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: () => Promise.resolve() }
    : directory;
  const items = selfFirst(found, selfId);
  // Until the list answers the words in the field, its first person is not the one meant. One letter is never searched.
  const answered = query === debounced && !isPlaceholderData && query.trim().length !== 1;
  const fullName = (u: PickedUser) => displayName(u) || u.email || t("userPicker.unnamed");

  const anchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const onScroll = () => {
    const el = listRef.current;
    if (!el || !hasNextPage || isFetchingNextPage) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 96) void fetchNextPage();
  };

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  const select = (u: UserRefDTO) => {
    onChange({
      id: u.id,
      firstName: u.firstName,
      lastName: u.lastName,
      preferredName: u.preferredName,
      email: u.email,
      avatarUrl: u.avatarUrl,
    });
    close();
    requestAnimationFrame(() => buttonRef.current?.focus());
  };

  const openWith = (typed: string) => {
    if (disabled) return;
    setQuery(typed);
    setOpen(true);
  };

  return (
    <Popover open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
      <PopoverAnchor asChild>
        <div ref={anchorRef} className="w-full">
          {open ? (
            <div
              onMouseDown={(e) => {
                // A press beside the text (the arrow) closes the list, and never takes the caret out of the field first.
                if (e.target === inputRef.current) return;
                e.preventDefault();
                close();
                requestAnimationFrame(() => buttonRef.current?.focus());
              }}
              className={cn("flex w-full items-center gap-2 rounded-control border border-accent bg-card px-3 shadow-focus", tall ? "h-10" : "h-9")}
            >
              <Icon icon={Search01Icon} size="sm" className="flex-none text-tertiary" />
              <input
                ref={inputRef}
                id={id}
                role="combobox"
                aria-expanded={open}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-label={ariaLabel}
                aria-invalid={invalid || undefined}
                aria-describedby={describedBy}
                value={query}
                placeholder={t("userPicker.find")}
                onChange={(e) => setQuery(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (answered && items[0]) select(items[0]);
                  } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    listRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    close();
                    requestAnimationFrame(() => buttonRef.current?.focus());
                  }
                }}
                className="min-w-0 flex-1 bg-transparent text-body text-primary outline-none placeholder:text-tertiary"
              />
              <Icon icon={ArrowUp01Icon} size="sm" className="flex-none text-tertiary" />
            </div>
          ) : (
            <button
              ref={buttonRef}
              id={id}
              type="button"
              aria-labelledby={ariaLabel ? [`${listId}-label`, `${listId}-value`].join(" ") : undefined}
              aria-describedby={describedBy}
              disabled={disabled}
              onClick={() => openWith("")}
              onKeyDown={(e) => {
                // A letter typed on the closed field starts the search with it.
                if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== " ") {
                  e.preventDefault();
                  openWith(e.key);
                } else if ((e.key === "Backspace" || e.key === "Delete") && value && allowClear) {
                  e.preventDefault();
                  onChange(null);
                } else if (e.key === "ArrowDown" || e.key === "Enter") {
                  e.preventDefault();
                  openWith("");
                }
              }}
              className={cn(
                tall ? "h-10" : "h-9",
                "flex w-full items-center justify-between gap-2 rounded-control border border-strong bg-card px-3 text-body outline-none transition-colors hover:bg-subtle focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-50",
                invalid && "border-danger",
              )}
            >
              {ariaLabel && <span id={`${listId}-label`} className="sr-only">{ariaLabel}</span>}
              {value ? (
                <span className="flex min-w-0 items-center gap-2">
                  <Avatar className={cn("shrink-0", tall ? "size-6" : "size-5")}>
                    {value.avatarUrl ? <AvatarImage src={value.avatarUrl} alt="" /> : null}
                    <AvatarFallback name={displayName(value) || value.email}>{initialsOf(displayName(value) || value.email)}</AvatarFallback>
                  </Avatar>
                  <span id={`${listId}-value`} className="truncate text-primary">{fullName(value)}</span>
                </span>
              ) : (
                <span id={`${listId}-value`} className="text-tertiary">{placeholder ?? t("userPicker.placeholder")}</span>
              )}

              <Icon icon={ArrowDown01Icon} size="sm" className="flex-none text-tertiary" />
            </button>
          )}
        </div>
      </PopoverAnchor>

      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] p-0"
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          if (e.target instanceof Node && anchorRef.current?.contains(e.target)) e.preventDefault();
        }}
      >
        <div id={listId} ref={listRef} onScroll={onScroll} role="listbox" className="max-h-64 overflow-y-auto p-1">
          {isLoading ? (
            <div className="flex justify-center px-2 py-6"><NodRing size="md" /></div>
          ) : isError && items.length === 0 ? (
            <p role="alert" className="px-2 py-6 text-center text-body text-tertiary">{t("userPicker.failed")}</p>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-2 py-6 text-center text-body text-tertiary">
              <Illustration scene="no-results-s" size="s" />
              {query.trim() ? t("emptyState.nothingCalled", { query: query.trim() }) : t("userPicker.empty")}
            </div>
          ) : (
            items.map((u, index) => {
              const isSelected = value?.id === u.id;
              const name = fullName(u);
              return (
                <button
                  key={u.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => select(u)}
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
                    withJob ? "h-10" : "h-9",
                    "flex w-full items-center gap-2 rounded-control px-2 text-left text-body outline-none transition-colors hover:bg-subtle focus-visible:bg-subtle",
                    isSelected ? "font-medium text-accent-text" : "text-primary",
                  )}
                >
                  <Avatar className="h-6 w-6 shrink-0">
                    {u.avatarUrl ? <AvatarImage src={u.avatarUrl} alt="" /> : null}
                    <AvatarFallback name={displayName(u) || u.email}>{initialsOf(displayName(u) || u.email)}</AvatarFallback>
                  </Avatar>
                  <span className="flex min-w-0 flex-1 items-baseline gap-1">
                    <span className={cn("min-w-0 truncate", withJob && "font-medium")}>{u.id === selfId ? t("userPicker.you", { name }) : name}</span>
                    {withJob && jobOf(u) ? <span className="min-w-0 truncate font-normal text-tertiary">{jobOf(u)}</span> : null}
                    {noteFor?.(u.id) && <span className="flex-none font-normal text-tertiary">{noteFor(u.id)}</span>}
                  </span>
                  {isSelected && <Icon icon={Tick02Icon} size="sm" className="flex-none text-accent-text" />}
                </button>
              );
            })
          )}
          {isFetchingNextPage && (
            <p className="px-2 py-2 text-center text-hint text-tertiary">{t("userPicker.loadingMore")}</p>
          )}
        </div>
        {value && allowClear && (
          <div className="border-t border-divider p-1">
            <button
              type="button"
              onClick={() => {
                onChange(null);
                close();
                requestAnimationFrame(() => buttonRef.current?.focus());
              }}
              className="flex h-9 w-full items-center gap-2 rounded-control px-2 text-left text-body text-secondary outline-none transition-colors hover:bg-subtle focus-visible:bg-subtle"
            >
              <Icon icon={Cancel01Icon} size="sm" className="mx-1 flex-none text-tertiary" />
              {t("userPicker.clear")}
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
