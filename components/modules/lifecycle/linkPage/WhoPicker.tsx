"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/desact/popover";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { ListError } from "@/components/ui/PeoplePicker";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { emptySegment } from "@/models/segment/Segment";
import { displayName } from "@/models/user/personName";
import type { LinkPageRole, LinkPageWho } from "@/models/lifecycle";
import { cn } from "@/lib/cn";
import type { PersonLook } from "./linkPageDraft";

export const CompanySquare: React.FC<{ name: string }> = ({ name }) => (
  <span aria-hidden className="grid size-6 flex-none place-items-center rounded-tag bg-accent text-hint font-semibold text-on-accent">
    {name.trim().charAt(0).toUpperCase()}
  </span>
);

type Option = { key: string; who: LinkPageWho; name: string; avatarUrl?: string | null };

/** Find a person or a role: an open field with its list under it. It closes on a pick, on Escape and on leaving it. */
export const WhoPicker: React.FC<{
  roles: LinkPageRole[];
  /** Offers the company itself, last. */
  companyName?: string | null;
  selected?: LinkPageWho | null;
  /** People already there: not offered again. */
  without?: string[];
  onPick: (who: LinkPageWho, look?: PersonLook) => void;
  onClose: () => void;
  "aria-label": string;
}> = ({ roles, companyName, selected, without = [], onPick, onClose, "aria-label": label }) => {
  const t = useTranslations("lifecycle.linkPage");
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const listId = React.useId();
  const people = useSegmentResolve(emptySegment(), true, useDebouncedValue(query, 250));
  const q = query.trim().toLocaleLowerCase();
  const matches = (name: string) => !q || name.toLocaleLowerCase().includes(q);

  const roleOptions: Option[] = roles.map((role) => ({ key: role, who: { role }, name: t(`role.${role}`) })).filter((o) => matches(o.name));
  const peopleOptions: Option[] = people.items
    .filter((u) => !without.includes(u.id))
    .map((u) => ({ key: u.id, who: { role: "PERSON", userId: u.id }, name: displayName(u) || u.email || "", avatarUrl: u.avatarUrl ?? null }));
  const company = companyName ? t("everyoneAt", { company: companyName }) : null;
  const companyOptions: Option[] = company && matches(company) ? [{ key: "COMPANY", who: { role: "COMPANY" }, name: company }] : [];
  const failed = people.isError && people.items.length === 0;
  const options = [...roleOptions, ...peopleOptions, ...companyOptions];
  const at = Math.min(active, Math.max(options.length - 1, 0));

  const pick = (o: Option) => {
    onPick(o.who, o.who.role === "PERSON" ? { name: o.name, avatarUrl: o.avatarUrl ?? null } : undefined);
    onClose();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (options.length) setActive((at + (e.key === "ArrowDown" ? 1 : options.length - 1)) % options.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (options[at]) pick(options[at]);
    } else if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
    }
  };

  const row = (o: Option) => {
    const i = options.indexOf(o);
    const chosen = selected != null && selected.role === o.who.role && (selected.userId ?? null) === (o.who.userId ?? null);
    return (
      <div
        key={o.key}
        id={`${listId}-${o.key}`}
        role="option"
        aria-selected={i === at}
        onMouseMove={() => i !== at && setActive(i)}
        onClick={() => pick(o)}
        className={cn("flex h-9 cursor-pointer items-center gap-2.5 rounded-control px-2 text-body text-primary", i === at && "bg-accent-subtle", chosen && "text-accent-text")}
      >
        {o.who.role === "PERSON" && <PersonAvatar name={o.name} avatarUrl={o.avatarUrl} size={24} />}
        {o.who.role === "COMPANY" && <CompanySquare name={companyName ?? ""} />}
        <span className="min-w-0 flex-1 truncate">{o.name}</span>
        {chosen && <Icon icon={Tick02Icon} size="sm" />}
      </div>
    );
  };

  return (
    <Popover open onOpenChange={(next) => !next && onClose()}>
      <PopoverAnchor asChild>
        <div className="flex h-9 w-[280px] max-w-full items-center gap-2 rounded-control border border-accent bg-card pl-3 pr-2.5 shadow-focus">
          <input
            autoFocus
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={options[at] ? `${listId}-${options[at].key}` : undefined}
            aria-label={label}
            value={query}
            placeholder={t("find")}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            onBlur={onClose}
            className="min-w-0 flex-1 bg-transparent text-body text-primary outline-none placeholder:text-tertiary"
          />
          <Icon icon={ArrowDown01Icon} size="sm" className="text-primary" />
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="max-h-[min(460px,var(--radix-popover-content-available-height))] w-[280px] overflow-y-auto p-1.5"
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
        onMouseDown={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (people.hasNextPage && !people.isFetchingNextPage && el.scrollHeight - el.scrollTop - el.clientHeight < 96) void people.fetchNextPage();
        }}
      >
        <div role="listbox" id={listId} aria-label={label}>
          {roleOptions.length > 0 && <p className="px-2 pb-1 pt-2 text-hint text-tertiary">{t("roles")}</p>}
          {roleOptions.map(row)}
          {peopleOptions.length > 0 && <p className="px-2 pb-1 pt-2 text-hint text-tertiary">{t("people")}</p>}
          {peopleOptions.map(row)}
          {companyOptions.length > 0 && (
            <div className={cn(options.length > 1 && "mt-1.5 border-t border-divider pt-1.5")}>{companyOptions.map(row)}</div>
          )}
          {failed && <ListError onRetry={() => void people.refetch()} />}
          {options.length === 0 && !failed && <p className="px-2 py-1.5 text-body text-tertiary">{t(people.isFetching ? "searching" : "noOne")}</p>}
        </div>
      </PopoverContent>
    </Popover>
  );
};
