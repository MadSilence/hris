"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, PencilEdit02Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { SettingsSheet } from "@/components/modules/settings/shared/SettingsSheet";
import { useCalendarHolders } from "@/components/modules/publicHolidays/data";
import { cn } from "@/lib/cn";
import { useDateFormatter } from "@/lib/date";
import type { CalendarHolder, HolidayCalendar } from "@/models/publicHolidays/holidayCalendars";
import { AddPeopleDialog } from "./AddPeopleDialog";
import { ChangeCalendarDialog } from "./ChangeCalendarDialog";
import { RemovePeopleDialog } from "./RemovePeopleDialog";

const ROW = "grid min-w-[680px] grid-cols-[18px_minmax(0,1.66fr)_minmax(0,1fr)_140px_64px] items-center gap-x-6 border-t border-divider px-[34px]";
/** Rows drawn at first; a calendar may be the whole company's. */
const PAGE = 100;

type Opened = { kind: "add" } | { kind: "change" | "remove"; holders: CalendarHolder[] };

/** Everyone who has the calendar, however they got it. */
export const PeopleTab: FC<{ calendar: HolidayCalendar }> = ({ calendar }) => {
  const t = useTranslations("holidays.people");
  const tCommon = useTranslations("common");
  const formatDate = useDateFormatter();
  const holders = useCalendarHolders(calendar.id);
  const [query, setQuery] = useState("");
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());
  const [drawn, setDrawn] = useState(PAGE);
  const [opened, setOpened] = useState<Opened | null>(null);

  const people = holders.data?.people ?? [];
  const hidden = holders.data?.hidden ?? 0;
  const words = query.trim().toLowerCase();
  const shown = people.filter(({ person }) => person.name.toLowerCase().includes(words));
  // Somebody who has left the list since is not acted on.
  const picked = shown.filter(({ person }) => ticked.has(person.id));

  const toggle = (id: string) =>
    setTicked((before) => {
      const next = new Set(before);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const all = () => setTicked(new Set(shown.map(({ person }) => person.id)));
  const none = () => setTicked(new Set());

  const from = ({ givenBy, place }: CalendarHolder) => {
    if (givenBy === null) return t("from.hand");
    if (givenBy === "COUNTRY") return place ?? t("from.country");
    return place ?? t("from.company");
  };

  return (
    <>
      <SettingsSheet className="overflow-hidden">
        {picked.length > 0 ? (
          <div role="group" aria-label={t("selected", { count: picked.length })} className="flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 px-[34px] py-3">
            <span className="text-body font-medium text-primary tabular-nums">{t("selected", { count: picked.length })}</span>
            {picked.length < shown.length ? (
              <Button type="button" variant="link" size="sm" onClick={all}>{t("selectAll", { count: shown.length })}</Button>
            ) : (
              <Button type="button" variant="link" size="sm" onClick={none}>{t("clear")}</Button>
            )}
            <span className="ml-auto flex gap-2">
              <Button type="button" variant="secondary" onClick={() => setOpened({ kind: "change", holders: picked })}>{t("change")}</Button>
              <Button type="button" variant="secondary" onClick={() => setOpened({ kind: "remove", holders: picked })}>{tCommon("actions.remove")}</Button>
            </span>
          </div>
        ) : (
          <div className="flex h-16 items-center gap-4 px-[34px]">
            <Icon icon={Search01Icon} size="md" className="shrink-0 text-tertiary" />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("find")}
              aria-label={t("find")}
              className="min-w-0 flex-1 bg-transparent text-record text-primary outline-none placeholder:text-tertiary"
            />
            <Button type="button" variant="secondary" glyph="add" onClick={() => setOpened({ kind: "add" })}>{t("add")}</Button>
          </div>
        )}

        {holders.isError ? (
          <div className="border-t border-divider py-12">
            <ErrorState error={holders.error} onRetry={() => void holders.refetch()} />
          </div>
        ) : holders.data && people.length === 0 ? (
          <div className="border-t border-divider py-12">
            <EmptyState scene="people" title={t(hidden > 0 ? "emptyHidden" : "empty")} description={hidden > 0 ? t("hidden", { count: hidden }) : t("emptyText")} />
          </div>
        ) : holders.data && shown.length === 0 ? (
          <div className="border-t border-divider py-12">
            <NoResults title={tCommon("emptyState.nothingCalled", { query: query.trim() })} />
          </div>
        ) : (
          <div role="table" aria-label={t("find")} aria-busy={!holders.data || undefined} className="overflow-x-auto">
            <div role="row" className={cn(ROW, "h-11 text-hint font-medium text-tertiary")}>
              <span role="columnheader" className="flex">
                <Checkbox
                  aria-label={t("pickAll")}
                  disabled={!holders.data}
                  checked={picked.length === 0 ? false : picked.length === shown.length ? true : "indeterminate"}
                  onCheckedChange={() => (picked.length === shown.length ? none() : all())}
                />
              </span>
              {(["person", "from", "since"] as const).map((column) => (
                <span key={column} role="columnheader">{t(`columns.${column}`)}</span>
              ))}
            </div>
            {!holders.data
              ? [0, 1, 2].map((row) => (
                  <div key={row} role="row" className={cn(ROW, "min-h-[60px]")}>
                    <span />
                    <span className="shimmer h-[18px] w-3/5 rounded-control bg-mist" />
                    <span className="shimmer h-[18px] w-3/5 rounded-control bg-mist" />
                    <span className="shimmer h-[18px] w-3/5 rounded-control bg-mist" />
                  </div>
                ))
              : shown.slice(0, drawn).map((holder) => {
                  const { person } = holder;
                  return (
                    <div key={person.id} role="row" className={cn(ROW, "min-h-[60px] text-body text-primary")}>
                      <span role="cell" className="flex">
                        <Checkbox
                          aria-label={t("pick", { name: person.name })}
                          checked={ticked.has(person.id)}
                          onCheckedChange={() => toggle(person.id)}
                        />
                      </span>
                      <span role="cell" className="min-w-0">
                        <UserChip leading id={person.id} name={person.name} avatarUrl={person.avatarUrl} />
                      </span>
                      <span role="cell" className="min-w-0 truncate text-secondary">{from(holder)}</span>
                      <span role="cell" className="text-secondary">
                        {holder.since && formatDate(holder.since, { style: "medium" })}
                      </span>
                      <span role="cell" className="flex justify-end">
                        <RowButton label={t("changeFor", { name: person.name })} tip={t("change")} icon={PencilEdit02Icon} onClick={() => setOpened({ kind: "change", holders: [holder] })} />
                        <RowButton label={t("removeNamed", { name: person.name, calendar: calendar.name })} tip={t("removeFrom", { calendar: calendar.name })} icon={Cancel01Icon} onClick={() => setOpened({ kind: "remove", holders: [holder] })} />
                      </span>
                    </div>
                  );
                })}
          </div>
        )}
        {shown.length > drawn && (
          <div className="flex justify-center border-t border-divider py-3">
            <Button type="button" variant="ghost" size="sm" onClick={() => setDrawn((n) => n + PAGE)}>{tCommon("actions.showMore")}</Button>
          </div>
        )}
        {people.length > 0 && hidden > 0 && (
          <p className="border-t border-divider px-[34px] py-4 text-hint text-tertiary">{t("hidden", { count: hidden })}</p>
        )}
      </SettingsSheet>

      {opened?.kind === "add" && <AddPeopleDialog calendar={calendar} onClose={() => setOpened(null)} />}
      {opened?.kind === "change" && (
        <ChangeCalendarDialog calendar={calendar} holders={opened.holders} onClose={() => setOpened(null)} onDone={none} />
      )}
      {opened?.kind === "remove" && (
        <RemovePeopleDialog calendar={calendar} holders={opened.holders} onClose={() => setOpened(null)} onDone={none} />
      )}
    </>
  );
};

const RowButton: FC<{ label: string; tip: string; icon: typeof Cancel01Icon; onClick: () => void }> = ({ label, tip, icon, onClick }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button type="button" variant="ghost" size="icon" aria-label={label} onClick={onClick} className="text-tertiary hover:text-primary">
        <Icon icon={icon} size="sm" />
      </Button>
    </TooltipTrigger>
    <TooltipContent>{tip}</TooltipContent>
  </Tooltip>
);
