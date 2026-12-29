"use client";

import * as React from "react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { NodRing } from "@/components/desact/nod";
import { Combobox, type ComboboxOption } from "@/components/ui/Combobox";
import { PersonAvatar } from "@/components/modules/automations/shared";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue";
import { emptySegment } from "@/models/segment/Segment";
import { displayName } from "@/models/user/personName";
import type { PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import type { HandoverChoice } from "./handover";

export type HandoverManager = { id: string; name: string; avatarUrl?: string | null };

const MANAGER = "__manager";
const KEEP = "__keep";

/**
 * One kind of what a leaver looks after — what it is, how much of it — and whom it goes to on the last day: the line
 * manager unless somebody else is picked, or "Keep with {name}". Offboarding hands work on the same way.
 */
export const HandoverRow: React.FC<{
  title: string;
  count: string;
  choice: HandoverChoice;
  onChange: (choice: HandoverChoice) => void;
  /** Who takes it when nobody is picked; null when there is nobody. */
  manager: HandoverManager | null;
  /** The default is not the leaver's own manager, so it is not called one. */
  notLineManager?: boolean;
  /** The leaver's first name, for "Keep with {name}". */
  leaverName: string;
  /** People not to offer: the leaver themself. */
  excludeId?: string;
  disabled?: boolean;
}> = ({ title, count, choice, onChange, manager, notLineManager, leaverName, excludeId, disabled }) => {
  const t = useTranslations("organization");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debounced = useDebouncedValue(query, 300);
  const people = useSegmentResolve(emptySegment(), open, debounced);
  const fieldId = React.useId();

  const optionOf = (person: PickedUser): ComboboxOption => {
    const name = displayName(person) || person.email || "";
    return { value: person.id, label: name, icon: <PersonAvatar name={name} avatarUrl={person.avatarUrl} size={22}/> };
  };

  // Typed, the list is what the server found; the manager stays in it as the default choice when they match.
  const searching = query.trim().length > 0;
  const settling = searching && query !== debounced;
  const managerOption: ComboboxOption | null = manager && {
    value: MANAGER,
    label: manager.name,
    hint: notLineManager ? undefined : `· ${t("profile.employment.handover.lineManager")}`,
    icon: <PersonAvatar name={manager.name} avatarUrl={manager.avatarUrl} size={22}/>,
  };
  const managerListed = !searching || people.items.some((u) => u.id === manager?.id);
  const others = people.items.filter((u) => u.id !== excludeId && u.id !== manager?.id);
  // Closed, the field needs only what is chosen: the person may not be on the first page of the list.
  const listed = open ? others.map(optionOf) : choice.kind === "person" ? [optionOf(choice.person)] : [];

  const value = choice.kind === "keep" ? KEEP : choice.kind === "person" ? choice.person.id : manager ? MANAGER : null;

  const pick = (id: string | null) => {
    if (id === KEEP) return onChange({ kind: "keep" });
    if (id === MANAGER) return onChange({ kind: "manager" });
    const u = others.find((person) => person.id === id);
    if (!u) return;
    onChange({
      kind: "person",
      person: { id: u.id, firstName: u.firstName, lastName: u.lastName, preferredName: u.preferredName, email: u.email, avatarUrl: u.avatarUrl },
    });
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_290px] items-center gap-4">
      <div className="min-w-0">
        <div id={fieldId} className="text-body font-medium text-primary">{title}</div>
        <div className="text-label text-secondary">{count}</div>
      </div>
      <Combobox
        aria-labelledby={fieldId}
        options={[
          ...(managerOption && managerListed ? [managerOption] : []),
          ...listed,
          { value: KEEP, label: t("profile.employment.handover.keepWith", { name: leaverName }), special: true },
        ]}
        value={value}
        onChange={pick}
        onQueryChange={setQuery}
        onOpenChange={setOpen}
        listState={open && (people.isLoading || settling) ? <div className="flex justify-center py-3"><NodRing size="sm"/></div> : undefined}
        displayLabel={choice.kind === "manager" && manager && !notLineManager ? t("profile.employment.handover.managerShown", { name: manager.name }) : undefined}
        placeholder={t("profile.employment.handover.pickPerson")}
        findLabel={t("profile.employment.handover.findPerson")}
        emptyLabel={t("profile.employment.handover.noOne")}
        clearable={false}
        disabled={disabled}
        className="h-10 text-record"
      />
    </div>
  );
};
