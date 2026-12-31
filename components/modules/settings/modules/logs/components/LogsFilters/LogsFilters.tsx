"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, FilterHorizontalIcon } from "@hugeicons/core-free-icons";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { Combobox } from "@/components/ui/Combobox";
import { DatePicker } from "@/components/ui/DatePicker";
import { FilterChip } from "@/components/ui/FilterChip";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { useShortDates } from "@/lib/date";
import type { ActivityCatalog, ActivityLogFilters } from "@/models/activityLog";
import { emptySegment } from "@/models/segment/Segment";
import { displayName } from "@/models/user/personName";

const ANY = "__any__";
/** Everybody who is not a person; a person is picked by name. */
const ACTOR_TYPES = ["SYSTEM", "INTEGRATION"] as const;

type Props = {
  catalog: ActivityCatalog | undefined;
  value: ActivityLogFilters;
  onChange: (next: ActivityLogFilters) => void;
};

/** What the filters leave when they are cleared: the search is a control of its own. */
const cleared = (value: ActivityLogFilters): ActivityLogFilters => (value.search ? { search: value.search } : {});

const picked = (next: string | null): string | undefined => (!next || next === ANY ? undefined : next);

const useActorType = () => {
  const t = useTranslations("settings.logs.filters");
  return (type: string) => (type === "SYSTEM" ? t("actorSystem") : type === "INTEGRATION" ? t("actorIntegration") : t("actorUser"));
};

/** The Filter button and every filter the log has. Each applies as it is picked. */
export const LogsFilters: React.FC<Props & { onPerson: (id: string, name: string) => void; personName: (id: string) => string }> = ({ catalog, value, onChange, onPerson, personName }) => {
  const t = useTranslations("settings.logs.filters");
  const tAccess = useTranslations("access");
  const set = (patch: Partial<ActivityLogFilters>) => onChange({ ...value, ...patch });

  // Close to two hundred actions: grouped by module.
  const actions = React.useMemo(() => {
    const labels = new Map((catalog?.modules ?? []).map((module) => [module.code, module.label]));
    const grouped = new Map<string, { value: string; label: string; group: string }[]>();
    for (const action of catalog?.actions ?? []) {
      const list = grouped.get(action.module) ?? [];
      list.push({ value: action.code, label: action.label, group: labels.get(action.module) ?? action.module });
      grouped.set(action.module, list);
    }
    return grouped;
  }, [catalog]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <FilterChip>
          <Icon icon={FilterHorizontalIcon} size="sm" />
          {tAccess("audience.filter.button")}
        </FilterChip>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-[420px] max-w-[92vw] flex-col gap-3.5 rounded-panel px-5 py-[18px]">
        <Row label={t("when")}>
          <DatePicker
            value={value.from?.slice(0, 10) ?? ""}
            onChange={(date) => set({ from: date ? `${date}T00:00:00` : undefined })}
            placeholder={t("from")}
            className="min-w-0 flex-1"
          />
          <DatePicker
            value={value.to?.slice(0, 10) ?? ""}
            onChange={(date) => set({ to: date ? `${date}T23:59:59` : undefined })}
            placeholder={t("to")}
            className="min-w-0 flex-1"
          />
        </Row>
        <Row label={t("doneBy")}>
          <DoneBy value={value} onChange={set} onPerson={onPerson} personName={personName} />
        </Row>
        <Row label={t("module")}>
          <SearchableSelect
            aria-label={t("module")}
            options={[
              { value: ANY, label: t("allModules"), special: true },
              ...(catalog?.modules ?? []).map((module) => ({ value: module.code, label: module.label })),
            ]}
            value={value.module ?? ANY}
            onChange={(next) => {
              if (next === (value.module ?? ANY)) return;
              set({ module: picked(next), action: undefined });
            }}
            findLabel={t("findModule")}
            clearable={false}
            className="w-full"
          />
        </Row>
        <Row label={t("action")}>
          <SearchableSelect
            aria-label={t("action")}
            options={[
              { value: ANY, label: t("allActions"), special: true },
              ...(value.module ? actions.get(value.module) ?? [] : [...actions.values()].flat()),
            ]}
            value={value.action ?? ANY}
            onChange={(next) => set({ action: picked(next) })}
            findLabel={t("findAction")}
            clearable={false}
            className="w-full"
          />
        </Row>
        <Row label={t("kind")}>
          <SearchableSelect
            aria-label={t("kind")}
            options={[
              { value: ANY, label: t("anyKind"), special: true },
              ...(catalog?.verbs ?? []).map((verb) => ({ value: verb.code, label: verb.label })),
            ]}
            value={value.verb ?? ANY}
            onChange={(next) => set({ verb: picked(next) })}
            findLabel={t("findKind")}
            clearable={false}
            className="w-full"
          />
        </Row>
        <Row label={t("through")}>
          <SearchableSelect
            aria-label={t("through")}
            options={[
              { value: ANY, label: t("throughAnything"), special: true },
              { value: "mcp", label: t("throughAssistant") },
            ]}
            value={value.via ?? ANY}
            onChange={(next) => set({ via: picked(next) })}
            findLabel={t("findThrough")}
            clearable={false}
            className="w-full"
          />
        </Row>
        <div className="border-t border-divider pt-3">
          <button
            type="button"
            onClick={() => onChange(cleared(value))}
            className="cursor-pointer rounded-control text-label text-accent-text outline-none hover:underline focus-visible:shadow-focus"
          >
            {t("clearAll")}
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="flex items-center gap-3">
    <span className="w-24 shrink-0 text-body text-secondary">{label}</span>
    <div className="flex min-w-0 flex-1 gap-2">{children}</div>
  </div>
);

/** Anyone, the product itself, or a person found by name. */
const DoneBy: React.FC<{
  value: ActivityLogFilters;
  onChange: (patch: Partial<ActivityLogFilters>) => void;
  onPerson: (id: string, name: string) => void;
  personName: (id: string) => string;
}> = ({ value, onChange, onPerson, personName }) => {
  const t = useTranslations("settings.logs.filters");
  const actorType = useActorType();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const people = useSegmentResolve(emptySegment(), open, useDebouncedValue(query, 300));
  const typed = query.trim().toLocaleLowerCase();
  const fixed = [
    { value: ANY, label: t("anyone"), special: true },
    ...ACTOR_TYPES.map((type) => ({ value: type, label: actorType(type) })),
  ].filter((option) => option.label.toLocaleLowerCase().includes(typed));
  const found = people.items.map((person) => ({ value: person.id, label: displayName(person) || person.email || "" }));

  return (
    <Combobox
      aria-label={t("doneBy")}
      options={[...fixed, ...found]}
      value={value.actorUserId ?? value.actorType ?? ANY}
      displayLabel={value.actorUserId ? personName(value.actorUserId) : value.actorType ? actorType(value.actorType) : null}
      onChange={(next) => {
        const person = found.find((one) => one.value === next);
        if (person) onPerson(person.value, person.label);
        onChange(person
          ? { actorUserId: person.value, actorType: undefined }
          : { actorUserId: undefined, actorType: picked(next) });
      }}
      onQueryChange={setQuery}
      onOpenChange={setOpen}
      onListScroll={(event) => {
        const list = event.currentTarget;
        if (people.hasNextPage && !people.isFetchingNextPage && list.scrollHeight - list.scrollTop - list.clientHeight < 96) void people.fetchNextPage();
      }}
      findLabel={t("findPerson")}
      clearable={false}
      className="w-full"
    />
  );
};

/** What narrows the log, above the column names; each × takes one off. Nothing while nothing does. */
export const LogsChips: React.FC<Props & { personName: (id: string) => string }> = ({ catalog, value, onChange, personName }) => {
  const t = useTranslations("settings.logs.filters");
  const tAccess = useTranslations("access");
  const shortDates = useShortDates();
  const actorType = useActorType();
  const named = (list: { code: string; label: string }[] | undefined, code: string) => list?.find((one) => one.code === code)?.label ?? code;
  const day = (moment: string) => shortDates.date(moment.slice(0, 10));

  const chips: { key: string; label: string; says: string; off: (keyof ActivityLogFilters)[] }[] = [];
  if (value.from && value.to) chips.push({ key: "when", label: t("when"), says: shortDates.range(value.from.slice(0, 10), value.to.slice(0, 10)), off: ["from", "to"] });
  else if (value.from) chips.push({ key: "from", label: t("from"), says: day(value.from), off: ["from"] });
  else if (value.to) chips.push({ key: "to", label: t("to"), says: day(value.to), off: ["to"] });
  if (value.actorUserId) chips.push({ key: "actor", label: t("doneBy"), says: personName(value.actorUserId), off: ["actorUserId"] });
  if (value.actorType) chips.push({ key: "actorType", label: t("doneBy"), says: actorType(value.actorType), off: ["actorType"] });
  if (value.targetUserId) chips.push({ key: "target", label: t("about"), says: personName(value.targetUserId), off: ["targetUserId"] });
  if (value.objectType) chips.push({ key: "object", label: t("about"), says: named(catalog?.entities, value.objectType), off: ["objectType"] });
  if (value.module) chips.push({ key: "module", label: t("module"), says: named(catalog?.modules, value.module), off: ["module"] });
  if (value.action) chips.push({ key: "action", label: t("action"), says: named(catalog?.actions, value.action), off: ["action"] });
  if (value.verb) chips.push({ key: "verb", label: t("kind"), says: named(catalog?.verbs, value.verb), off: ["verb"] });
  if (value.via) chips.push({ key: "via", label: t("through"), says: t("throughAssistant"), off: ["via"] });
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-divider px-[34px] py-3">
      {chips.map((chip) => (
        <span key={chip.key} className="inline-flex h-[30px] items-center gap-1.5 rounded-pill bg-accent-subtle pr-2 pl-3 text-label text-accent-text">
          <span className="max-w-72 truncate">{t("chip", { filter: chip.label, value: chip.says })}</span>
          <button
            type="button"
            aria-label={tAccess("audience.filter.removeChip", { field: chip.label })}
            onClick={() => onChange(Object.fromEntries(Object.entries(value).filter(([key]) => !chip.off.some((off) => off === key))))}
            className="flex cursor-pointer rounded-pill outline-none hover:text-primary focus-visible:shadow-focus"
          >
            <Icon icon={Cancel01Icon} size="sm" className="size-3.5" />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={() => onChange(cleared(value))}
        className="ml-1 cursor-pointer rounded-control text-label text-primary outline-none hover:underline focus-visible:shadow-focus"
      >
        {t("clearAll")}
      </button>
    </div>
  );
};
