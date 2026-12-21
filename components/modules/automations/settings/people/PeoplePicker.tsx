"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/desact/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue";
import { useUser } from "@/components/hooks/useUser/useUser";
import { emptySegment, type UserRefDTO } from "@/models/segment/Segment";
import type { AutomationCatalog, AutomationEventOption, RecipientSpec } from "@/models/automations";
import { cn } from "@/lib/cn";
import { useScrollFade } from "@/components/ui/ScrollFade";
import { PersonAvatar } from "../../shared";
import { ListError, ListLoading } from "../parts/parts";
import { addRecipient, recipientKey, removeRecipient, roleChoices, splitMatch, includesRecipient } from "./recipients";
import { displayName } from "@/models/user/personName";

export type PeoplePickerProps = {
  value: RecipientSpec[];
  onChange: (value: RecipientSpec[]) => void;
  catalog: Pick<AutomationCatalog, "recipientKinds" | "roles">;
  /** The trigger's event, when it is one: a time-off event adds "The approver". */
  event?: Pick<AutomationEventOption, "recipientKinds"> | null;
  /** One recipient (an assignee, a reviewer) or several (who gets it). */
  mode?: "single" | "multiple";
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  invalid?: boolean;
  disabled?: boolean;
  /** The field's words after the chips — "Add a person or a role", "Search people or roles". None by default. */
  placeholder?: string;
  /** `compact`: the automations' chip, words only. `avatar`: with an avatar or the role's initials. */
  chip?: "compact" | "avatar";
  /**
   * The words under a role row in place of the automations' own — a field outside the automations says what "The
   * person" is there (the person's name).
   */
  roleHint?: (r: RecipientSpec) => string | undefined;
  /**
   * `checklist`: everyone stays in the list with a box ticked when picked, a pick leaves the list open, and a ticked
   * row unticks. Only with `multiple`.
   */
  list?: "options" | "checklist";
  /** What the list hangs from and takes its width from, when that is wider than the field (the whole To row). */
  anchorRef?: React.RefObject<HTMLElement | null>;
};

const fullName = (u: { firstName?: string | null; lastName?: string | null; email?: string | null }) =>
  displayName(u) || u.email || "";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?";

type OrgRef = { id: string; name: string };
/** A row reads office and job. */
export const PEOPLE_EXTRAS = ["office", "job"];
/** "job · office" — what the people search returns of them (the job only to whoever sees it company-wide). */
const placeOf = (u: UserRefDTO): string =>
  [u.extras?.job as OrgRef | undefined, u.extras?.office as OrgRef | undefined]
    .map((r) => r?.name)
    .filter(Boolean)
    .join(" · ");

/** Their job title alone, for a checklist row. */
const jobOf = (u: UserRefDTO): string => (u.extras?.job as OrgRef | undefined)?.name ?? "";

/** The field is the list's anchor, unless the caller hangs the list from something wider. */
const FieldAnchor: React.FC<{ asAnchor: boolean; children: React.ReactElement }> = ({ asAnchor, children }) =>
  asAnchor ? <PopoverAnchor asChild>{children}</PopoverAnchor> : children;

/**
 * A person as a picker's option reads them: the photo, the name, and "job · office" under it. Read with
 * `PEOPLE_EXTRAS`, or the second line stays empty.
 */
export const PersonOptionBody: React.FC<{ person: UserRefDTO; query?: string }> = ({ person, query = "" }) => {
  const name = fullName(person);
  const place = placeOf(person);
  return (
    <>
      <Avatar className="size-7 shrink-0">
        {person.avatarUrl ? <AvatarImage src={person.avatarUrl} alt="" /> : null}
        <AvatarFallback name={name}>{initials(name)}</AvatarFallback>
      </Avatar>
      <span className="flex min-w-0 flex-col">
        <span className="truncate">
          <Bolded text={name} query={query} />
        </span>
        {place && <span className="truncate text-hint text-tertiary">{place}</span>}
      </span>
    </>
  );
};

/** A recipient's name, as a chip and as a list row. */
export const useRecipientLabel = (catalog: Pick<AutomationCatalog, "roles">) => {
  const tA = useTranslations("automations");
  return (r: RecipientSpec): string => {
    if (r.kind === "ROLE") return catalog.roles.find((x) => x.id === r.roleId)?.name ?? tA("recipient.ROLE");
    return tA(`recipient.${r.kind}`);
  };
};

const Bolded: React.FC<{ text: string; query: string }> = ({ text, query }) => {
  const parts = splitMatch(text, query);
  if (!parts) return <>{text}</>;
  return (
    <>
      {parts[0]}
      <span className="font-semibold text-primary">{parts[1]}</span>
      {parts[2]}
    </>
  );
};

/**
 * Who gets it, approves or does it: picks as chips in a combobox, the list in Roles and People A–Z. Values are
 * `RecipientSpec`s — a person is `USER` with their id.
 */
export const PeoplePicker: React.FC<PeoplePickerProps> = ({
  value,
  onChange,
  catalog,
  event,
  mode = "multiple",
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  invalid,
  disabled,
  placeholder,
  chip = "compact",
  roleHint: hintOverride,
  list = "options",
  anchorRef,
}) => {
  const checklist = list === "checklist" && mode === "multiple";
  const fadeRef = useScrollFade<HTMLDivElement>();
  const t = useTranslations("automationsSettings");
  const label = useRecipientLabel(catalog);
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listId = React.useId();
  const debounced = useDebouncedValue(query, 250);
  const people = useSegmentResolve(emptySegment(), open, debounced, PEOPLE_EXTRAS);

  const q = query.trim().toLocaleLowerCase();
  const roles = roleChoices(catalog, event)
    .filter((r) => mode === "single" || !includesRecipient(value, r))
    .filter((r) => !q || label(r).toLocaleLowerCase().includes(q));
  const picked = new Set(value.filter((r) => r.kind === "USER").map((r) => r.userId));
  const found = people.items.filter((u) => mode === "single" || checklist || !picked.has(u.id));
  const options: { key: string; spec: RecipientSpec }[] = [
    ...roles.map((r) => ({ key: recipientKey(r), spec: r })),
    ...found.map((u) => ({ key: `USER:${u.id}`, spec: { kind: "USER" as const, userId: u.id } })),
  ];

  React.useEffect(() => setActive(0), [query, open]);

  const pick = (spec: RecipientSpec) => {
    if (checklist && spec.kind === "USER" && picked.has(spec.userId ?? "")) {
      onChange(removeRecipient(value, spec));
      return;
    }
    onChange(addRecipient(value, spec, mode));
    setQuery("");
    // The rows keep the focus in the field (mousedown is prevented), so nothing has to put it back.
    if (mode === "single") setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, Math.max(options.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      if (open && options[active]) {
        e.preventDefault();
        pick(options[active].spec);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Backspace" && query === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (people.hasNextPage && !people.isFetchingNextPage && el.scrollHeight - el.scrollTop - el.clientHeight < 96) {
      void people.fetchNextPage();
    }
  };

  const activeKey = options[active]?.key;

  return (
    <Popover open={open && !disabled} onOpenChange={setOpen}>
      {anchorRef && <PopoverAnchor virtualRef={anchorRef as React.RefObject<HTMLElement>} />}
      <FieldAnchor asAnchor={!anchorRef}>
        <div
          onClick={() => {
            if (disabled) return;
            inputRef.current?.focus();
            setOpen(true);
          }}
          data-invalid={invalid || undefined}
          className={cn(
            "flex min-h-9 w-full cursor-text flex-wrap items-center gap-1.5 rounded-control border border-strong bg-card px-1.5 py-1",
            "transition-[border-color,box-shadow] hover:bg-subtle focus-within:border-accent focus-within:shadow-focus",
            "data-[invalid]:border-danger",
            disabled && "cursor-not-allowed bg-subtle",
          )}
        >
          {value.map((r) => (
            <RecipientChip
              key={recipientKey(r)}
              spec={r}
              label={label}
              disabled={disabled}
              withAvatar={chip === "avatar"}
              onRemove={() => onChange(removeRecipient(value, r))}
            />
          ))}
          <input
            ref={inputRef}
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && activeKey ? `${listId}-${activeKey}` : undefined}
            aria-label={ariaLabel}
            aria-labelledby={labelledBy}
            aria-invalid={invalid || undefined}
            disabled={disabled}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            className={cn(
              "h-6 flex-1 bg-transparent px-1 text-body text-primary outline-none placeholder:text-hint placeholder:text-tertiary",
              placeholder ? "min-w-40" : "min-w-12",
            )}
          />
        </div>
      </FieldAnchor>
      <PopoverContent
        align="start"
        className={cn("w-[var(--radix-popover-trigger-width)] min-w-72 p-0", checklist && "rounded-tint")}
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          // A click back in the field keeps the list open.
          if (e.target instanceof Node && inputRef.current?.parentElement?.contains(e.target)) e.preventDefault();
        }}
      >
        <div
          ref={checklist ? fadeRef : undefined}
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
          aria-multiselectable={checklist || undefined}
          className={cn("overflow-y-auto p-1", checklist ? "scroll-fade scroll-thumb max-h-[352px]" : "max-h-80")}
          onScroll={onScroll}
        >
          {roles.length > 0 && (
            <div role="group" aria-label={t("people.roles")}>
              <p className="px-2 pb-1 pt-2 text-hint font-medium text-tertiary">{t("people.roles")}</p>
              {roles.map((r) => {
                const key = recipientKey(r);
                return (
                  <div
                    key={key}
                    id={`${listId}-${key}`}
                    role="option"
                    aria-selected={key === activeKey}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(r)}
                    className={cn(
                      "flex min-h-9 cursor-default items-center gap-2 rounded-control px-2 py-1.5 text-body",
                      key === activeKey ? "bg-accent-subtle" : "hover:bg-accent-subtle",
                    )}
                  >
                    {/* Name over its hint: side by side in a narrow window the hint truncated the name. */}
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate">
                        <Bolded text={label(r)} query={query} />
                      </span>
                      <span className="truncate text-hint text-tertiary">{hintOverride?.(r) ?? roleHint(t, r)}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          )}
          <div role="group" aria-label={q ? t("people.people") : t("people.peopleAZ")}>
            {(found.length > 0 || people.isLoading) && (
              <p className="px-2 pb-1 pt-2 text-hint font-medium text-tertiary">{q ? t("people.people") : t("people.peopleAZ")}</p>
            )}
            {people.isLoading ? (
              <ListLoading />
            ) : people.isError ? (
              <ListError onRetry={() => void people.refetch()} />
            ) : (
              found.map((u) => {
                const key = `USER:${u.id}`;
                if (checklist) {
                  const on = picked.has(u.id);
                  return (
                    <div
                      key={key}
                      id={`${listId}-${key}`}
                      role="option"
                      aria-selected={on}
                      data-active={key === activeKey || undefined}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pick({ kind: "USER", userId: u.id })}
                      className="flex h-10 cursor-default items-center gap-2.5 rounded-control px-2 text-body hover:bg-accent-subtle data-[active]:bg-accent-subtle"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "inline-flex size-4 shrink-0 items-center justify-center rounded-glyph border-[1.5px]",
                          on ? "border-accent bg-accent text-on-accent" : "border-strong bg-card",
                        )}
                      >
                        {on && <Icon icon={Tick02Icon} size="sm" className="size-3" />}
                      </span>
                      <PersonAvatar name={fullName(u)} avatarUrl={u.avatarUrl} size={24} className="shrink-0" />
                      <span className="truncate text-primary">
                        <Bolded text={fullName(u)} query={query} />
                      </span>
                      {jobOf(u) && <span className="truncate text-label font-normal text-tertiary">{jobOf(u)}</span>}
                    </div>
                  );
                }
                return (
                  <div
                    key={key}
                    id={`${listId}-${key}`}
                    role="option"
                    aria-selected={key === activeKey}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick({ kind: "USER", userId: u.id })}
                    className={cn(
                      "flex min-h-11 cursor-default items-center gap-2 rounded-control px-2 py-1 text-body",
                      key === activeKey ? "bg-accent-subtle" : "hover:bg-accent-subtle",
                    )}
                  >
                    <PersonOptionBody person={u} query={query} />
                  </div>
                );
              })
            )}
            {people.isFetchingNextPage && <ListLoading />}
          </div>
          {!people.isLoading && !people.isError && roles.length === 0 && found.length === 0 && (
            // Nothing matching is one muted row, as in every dropdown.
            <div className="px-2 py-1.5 text-body text-tertiary">{t("people.noOne")}</div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

const roleHint = (t: ReturnType<typeof useTranslations<"automationsSettings">>, r: RecipientSpec): string => {
  switch (r.kind) {
    case "PERSON":
      return t("people.hint.person");
    case "ROLE":
      return t("people.hint.role");
    case "APPROVER":
      return t("people.hint.approver");
    default:
      return t("people.hint.relative");
  }
};

/** A pick inside the field: one line, an ellipsis and a tooltip when long, × to remove. */
const RecipientChip: React.FC<{
  spec: RecipientSpec;
  label: (r: RecipientSpec) => string;
  disabled?: boolean;
  withAvatar?: boolean;
  onRemove: () => void;
}> = ({ spec, label, disabled, withAvatar = false, onRemove }) => {
  const t = useTranslations("automationsSettings");
  const text = spec.kind === "USER" ? <UserName id={spec.userId ?? ""} /> : label(spec);
  const name = typeof text === "string" ? text : null;
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-pill bg-mist text-label leading-5 font-normal text-primary",
        withAvatar ? "h-7 pr-1.5 pl-1" : "h-[26px] px-2",
      )}
    >
      {withAvatar &&
        (spec.kind === "USER" ? (
          <UserAvatar id={spec.userId ?? ""} />
        ) : (
          <PersonAvatar name={label(spec)} size={20} className="shrink-0" />
        ))}
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="max-w-48 truncate">{text}</span>
        </TooltipTrigger>
        <TooltipContent>{text}</TooltipContent>
      </Tooltip>
      {!disabled && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          aria-label={name ? t("people.removeNamed", { name }) : t("people.remove")}
          className="inline-flex shrink-0 items-center justify-center rounded-pill text-tertiary outline-none hover:text-secondary focus-visible:shadow-focus"
        >
          <Icon icon={Cancel01Icon} size="sm" className={withAvatar ? "size-3.5" : "size-3"} />
        </button>
      )}
    </span>
  );
};

/** A person picked by id, as a 20 avatar: the photo or the initials are read back with the name. */
const UserAvatar: React.FC<{ id: string }> = ({ id }) => {
  const { data } = useUser(id);
  const name = data ? fullName(data) : "";
  return <PersonAvatar name={name} avatarUrl={data?.avatarUrl} size={20} className="shrink-0" />;
};

/** A person picked by id: the name is read back. */
export const UserName: React.FC<{ id: string }> = ({ id }) => {
  const t = useTranslations("automationsSettings");
  const { data } = useUser(id);
  return <>{data ? fullName(data) : t("conditions.aPerson")}</>;
};
