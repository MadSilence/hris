"use client";

import * as React from "react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { fieldClasses } from "@/components/desact/input";
import { NodRing } from "@/components/desact/nod";
import { SearchBox } from "@/components/ui/SearchBox";
import { PersonAvatar } from "@/components/modules/automations/shared";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue";
import { emptySegment } from "@/models/segment/Segment";
import { displayName } from "@/models/user/personName";
import { cn } from "@/lib/cn";
import type { HandoverChoice } from "./handover";

export type HandoverManager = { id: string; name: string; avatarUrl?: string | null };

const MenuRow: React.FC<{ picked: boolean; onSelect: () => void; children: React.ReactNode }> = ({ picked, onSelect, children }) => (
  <button
    type="button"
    role="option"
    aria-selected={picked}
    onClick={onSelect}
    className="flex h-9 w-full items-center gap-2.5 rounded-control px-2.5 text-left text-body text-primary outline-none hover:bg-subtle focus-visible:bg-subtle"
  >
    <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
    {picked && <Icon icon={Tick02Icon} size="sm" className="shrink-0 text-primary"/>}
  </button>
);

/**
 * One kind of what a leaver looks after — what it is, how much of it — and whom it goes to on the last day: the line
 * manager unless somebody else is picked, or "Keep with {name}". Offboarding hands work on the same way.
 */
export const HandoverRow: React.FC<{
  title: string;
  count: string;
  choice: HandoverChoice;
  onChange: (choice: HandoverChoice) => void;
  /** The leaver's manager, the default; null when they have none. */
  manager: HandoverManager | null;
  /** The leaver's first name, for "Keep with {name}". */
  leaverName: string;
  /** People not to offer: the leaver themself. */
  excludeId?: string;
  disabled?: boolean;
}> = ({ title, count, choice, onChange, manager, leaverName, excludeId, disabled }) => {
  const t = useTranslations("organization");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debounced = useDebouncedValue(query, 300);
  const people = useSegmentResolve(emptySegment(), open, debounced);
  const fieldId = React.useId();

  const pick = (next: HandoverChoice) => {
    onChange(next);
    setOpen(false);
    setQuery("");
  };

  const managerLine = manager && (
    <>
      <PersonAvatar name={manager.name} avatarUrl={manager.avatarUrl} size={22}/>
      <span className="truncate">{manager.name}</span>
      <span className="shrink-0 text-tertiary">· {t("profile.employment.handover.lineManager")}</span>
    </>
  );

  const shown = (() => {
    if (choice.kind === "keep") return <span className="truncate">{t("profile.employment.handover.keepWith", { name: leaverName })}</span>;
    if (choice.kind === "person") {
      const name = displayName(choice.person) || choice.person.email || "";
      return (
        <>
          <PersonAvatar name={name} avatarUrl={choice.person.avatarUrl} size={22}/>
          <span className="truncate">{name}</span>
        </>
      );
    }
    return managerLine ?? <span className="truncate text-tertiary">{t("profile.employment.handover.pickPerson")}</span>;
  })();

  const others = people.items.filter((u) => u.id !== excludeId && u.id !== manager?.id);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_290px] items-center gap-4">
      <div className="min-w-0">
        <div id={fieldId} className="text-body font-medium text-primary">{title}</div>
        <div className="text-label text-secondary">{count}</div>
      </div>
      <Popover open={open} onOpenChange={(next) => { setOpen(next); if (!next) setQuery(""); }}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            aria-labelledby={fieldId}
            className={cn(fieldClasses, "flex h-10 w-full items-center gap-2 px-3 text-left text-record disabled:cursor-not-allowed")}
          >
            <span className="flex min-w-0 flex-1 items-center gap-2">{shown}</span>
            <Icon icon={ArrowDown01Icon} size="sm" className="shrink-0 text-tertiary"/>
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-1.5">
          <SearchBox searchIn="people" value={query} onChange={setQuery} fullWidth className="mb-1"/>
          <div role="listbox" aria-labelledby={fieldId} className="max-h-64 overflow-y-auto">
            {manager && !query && (
              <MenuRow picked={choice.kind === "manager"} onSelect={() => pick({ kind: "manager" })}>{managerLine}</MenuRow>
            )}
            {people.isLoading ? (
              <div className="flex justify-center py-3"><NodRing size="sm"/></div>
            ) : others.length === 0 && query ? (
              <p className="px-2.5 py-2 text-body text-tertiary">{t("profile.employment.handover.noOne")}</p>
            ) : (
              others.map((u) => {
                const name = displayName(u) || u.email || "";
                return (
                  <MenuRow
                    key={u.id}
                    picked={choice.kind === "person" && choice.person.id === u.id}
                    onSelect={() => pick({
                      kind: "person",
                      person: { id: u.id, firstName: u.firstName, lastName: u.lastName, preferredName: u.preferredName, email: u.email, avatarUrl: u.avatarUrl },
                    })}
                  >
                    <PersonAvatar name={name} avatarUrl={u.avatarUrl} size={22}/>
                    <span className="truncate">{name}</span>
                  </MenuRow>
                );
              })
            )}
          </div>
          <div role="separator" className="mx-1.5 my-1 h-px bg-divider"/>
          <MenuRow picked={choice.kind === "keep"} onSelect={() => pick({ kind: "keep" })}>
            <span className="truncate">{t("profile.employment.handover.keepWith", { name: leaverName })}</span>
          </MenuRow>
        </PopoverContent>
      </Popover>
    </div>
  );
};
