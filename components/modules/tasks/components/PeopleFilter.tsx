"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { ChoiceMenuContent } from "@/components/desact/choice-menu";
import { DropdownMenu, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { cn } from "@/lib/cn";
import type { TaskPersonFacet } from "@/models/lifecycle";
import { firstNameOf } from "./TaskPieces";

/** More people than this, and the menu gets "Search people" on top (TG17b). */
export const SEARCH_PAST = 8;

/**
 * Assignee and Person (profile-tasks TG17–TG18, tasks-page TP5–TP6): a quiet control without a frame — "Assignee:"
 * 13/18 tertiary, the value 500 secondary, ⌄ — over a `ChoiceMenu`: Everyone, You (when `viewerId` is among them),
 * then everyone else A–Z, each with its count; past eight a search field on top, Everyone and You staying first.
 * Picked, the control becomes the accent pill "Assignee: Anna ⌄ | ×" (as Group on the calendar).
 */
export const PeopleFilter: React.FC<{
  kind: "assignee" | "person";
  people: TaskPersonFacet[];
  value: string | null;
  onChange: (id: string | null) => void;
  viewerId?: string | null;
  /** The picked pill names the person by first name (the tab) or in full (the page's Person). */
  pickedName?: "first" | "full";
}> = ({ kind, people, value, onChange, viewerId, pickedName = "first" }) => {
  const t = useTranslations("tasks");
  const [q, setQ] = React.useState("");
  const you = viewerId ? people.find((p) => p.id === viewerId) : undefined;
  const others = people.filter((p) => p.id !== you?.id).sort((a, b) => a.name.localeCompare(b.name));
  const total = people.reduce((n, p) => n + p.count, 0);
  const many = people.length > SEARCH_PAST;
  const term = q.trim().toLocaleLowerCase();
  const shownOthers = term ? others.filter((p) => p.name.toLocaleLowerCase().includes(term)) : others;

  const row = (name: string, count: number) => (
    <span className="flex min-w-0 items-center gap-2">
      <span className="truncate">{name}</span>
      <span className="shrink-0 font-normal text-tertiary">{count}</span>
    </span>
  );

  const options = [
    { value: null as string | null, label: row(t("bar.everyone"), total) },
    ...(you ? [{ value: you.id as string | null, label: row(t("menu.you"), you.count) }] : []),
    ...shownOthers.map((p) => ({ value: p.id as string | null, label: row(p.name, p.count) })),
  ];

  const picked = value ? people.find((p) => p.id === value) : undefined;
  const pickedLabel = !value
    ? t("bar.everyone")
    : value === viewerId
      ? t("menu.you")
      : picked
        ? pickedName === "full" ? picked.name : firstNameOf(picked)
        : "";
  const prefix = kind === "assignee" ? t("bar.assignee") : t("bar.person");

  const menu = (
    <ChoiceMenuContent
      align="start"
      className={cn("w-64", many && "max-h-96")}
      label={kind === "assignee" ? t("menu.assignee") : t("menu.person")}
      options={options}
      value={value}
      onChange={(next) => {
        setQ("");
        onChange(next);
      }}
      search={
        many ? (
          <div className="relative">
            <Icon icon={Search01Icon} size="sm" className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-tertiary" />
            <Input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.currentTarget.value)}
              placeholder={t("menu.searchPeople")}
              aria-label={t("menu.searchPeople")}
              className="h-8 pl-8.5 text-label font-normal"
            />
          </div>
        ) : undefined
      }
    />
  );

  if (!value) {
    return (
      <DropdownMenu onOpenChange={(open) => !open && setQ("")}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            data-testid={`${kind}-filter`}
            className="inline-flex h-8 items-center gap-1 rounded-control px-2 text-label font-normal text-tertiary outline-none hover:bg-mist focus-visible:shadow-focus data-[state=open]:bg-mist"
          >
            {prefix}
            <span className="font-medium text-secondary">{pickedLabel}</span>
            <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5" />
          </button>
        </DropdownMenuTrigger>
        {menu}
      </DropdownMenu>
    );
  }

  return (
    <span className="inline-flex h-8 max-w-72 items-center gap-1.5 rounded-pill bg-accent-subtle px-3 ring-1 ring-accent-ring ring-inset">
      <DropdownMenu onOpenChange={(open) => !open && setQ("")}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            data-testid={`${kind}-filter`}
            className="inline-flex min-w-0 items-center gap-1 text-label outline-none focus-visible:underline"
          >
            <span className="font-normal text-secondary">{prefix}</span>
            <span className="truncate font-medium text-accent-text">{pickedLabel}</span>
            <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5 text-accent-text" />
          </button>
        </DropdownMenuTrigger>
        {menu}
      </DropdownMenu>
      <span aria-hidden className="h-3.5 w-px bg-accent-ring" />
      <button
        type="button"
        aria-label={t("bar.clearFilter")}
        onClick={() => onChange(null)}
        className="flex rounded-pill text-accent-text outline-none focus-visible:shadow-focus"
      >
        <Icon icon={Cancel01Icon} size="sm" className="size-3.5" />
      </button>
    </span>
  );
};
