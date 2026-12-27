"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { UserIcon } from "@hugeicons/core-free-icons";
import { AudienceBuilder } from "@/components/audience/AudienceBuilder";
import { buildAudienceFields } from "@/components/audience/fieldCatalog";
import { useFilterValueLabel } from "@/components/audience/hooks/useFilterValueLabel";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { NoResults } from "@/components/feedback/EmptyState";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue";
import { PersonFace } from "@/components/modules/settings/shared/PersonLine";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { SearchBox } from "@/components/ui/SearchBox";
import type { Segment } from "@/models/segment/Segment";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import { displayName } from "@/models/user/personName";
import { dependsOnHolder, OWN_PLACE, type OtherPeople } from "./draft";
import { GridBox } from "./GridBox";
import type { GridRow } from "./rows";
import { useGridWords } from "./useGridWords";

const useOwnPlaces = () => {
  const t = useTranslations("roles.other");
  return React.useMemo(() => ({
    "sys:office": [{ id: OWN_PLACE["sys:office"], label: t("theirOffice") }],
    "sys:legal_entity": [{ id: OWN_PLACE["sys:legal_entity"], label: t("theirEntity") }],
  }), [t]);
};

/** The Other box: the level and its one value where that says it all, otherwise the levels and how many conditions. */
export const OtherBox = React.forwardRef<HTMLButtonElement, {
  row: GridRow;
  other: OtherPeople;
  fields: FieldDTO[] | undefined;
  changed?: boolean;
  fixed?: boolean;
  onClick?: () => void;
}>(function OtherBox({ row, other, fields, ...props }, ref) {
  const t = useTranslations("roles");
  const words = useGridWords();
  const filters = other.flatMap((segment) => segment?.filters ?? []);
  const one = other.filter(Boolean).length === 1 && filters.length === 1 ? filters[0] : null;
  const value = useOneValue(one, fields);
  const levels = words.otherLevels(row, other);
  const text = filters.length === 0
    ? undefined
    : value
      ? t("grid.someone", { level: levels, names: value })
      : t("grid.conditions", { levels, count: filters.length });
  return (
    <GridBox
      {...props}
      ref={ref}
      name={t("grid.box", { row: words.label(row.id), whose: words.whose("other"), level: text ?? t("levels.none") })}
      tone={text ? "given" : "none"}
      text={text}
      dashed
      oneLine
      aria-haspopup="dialog"
    />
  );
});

const NOTHING: FilterDTO = { field: "", op: "eq" };

const useOneValue = (filter: FilterDTO | null, fields: FieldDTO[] | undefined): string | null => {
  const places = useOwnPlaces();
  const field = React.useMemo(
    () => (filter ? buildAudienceFields(fields, () => true).find((one) => one.key === filter.field) ?? null : null),
    [filter, fields],
  );
  const label = useFilterValueLabel(field, fields?.find((one) => one.id === filter?.field) ?? null, filter ?? NOTHING);
  if (!filter || !field || !["eq", "in"].includes(filter.op)) return null;
  const values = filter.values ?? (filter.value ? [filter.value] : []);
  if (values.length !== 1) return null;
  return places[filter.field as keyof typeof places]?.find((one) => one.id === values[0])?.label ?? (label || null);
};

/** Who else a role reaches, level by level, in the product's own conditions. */
export const OtherPeopleDialog: React.FC<{
  row: GridRow;
  value: OtherPeople;
  fields: FieldDTO[] | undefined;
  loadingFields: boolean;
  /** The conditions to read, nothing to change. */
  readOnly?: boolean;
  onClose: () => void;
  onDone: (value: OtherPeople) => void;
}> = ({ row, value, fields, loadingFields, readOnly = false, onClose, onDone }) => {
  const t = useTranslations("roles.other");
  const tCommon = useTranslations("common");
  const words = useGridWords();
  const places = useOwnPlaces();
  const [draft, setDraft] = React.useState(value);
  const [unfinished, setUnfinished] = React.useState<ReadonlySet<number>>(new Set());
  const [tried, setTried] = React.useState(false);
  const [leaving, setLeaving] = React.useState(false);
  const dirty = unfinished.size > 0 || JSON.stringify(draft) !== JSON.stringify(value);
  const close = () => (dirty ? setLeaving(true) : onClose());
  const done = () => {
    setTried(true);
    if (unfinished.size === 0) onDone(draft);
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && close()}>
        <DialogContent className="sm:max-w-[720px]">
          <DialogHeader>
            <DialogTitle>{t("title", { row: words.label(row.id) })}</DialogTitle>
            <DialogDescription>{t("lead")}</DialogDescription>
          </DialogHeader>
          <div className="-mx-1 max-h-[60vh] overflow-y-auto px-1">
            {draft.map((segment, at) => (
              <Level
                key={at}
                name={at < row.levels.length ? words.level(row.levels[at].id) : t("blocks")}
                segment={segment}
                fields={fields}
                loadingFields={loadingFields}
                places={places}
                readOnly={readOnly}
                error={tried && unfinished.has(at) ? t("incomplete") : null}
                onFilters={(filters) =>
                  setDraft((before) => before.map((one, index) => (index !== at
                    ? one
                    : filters.length > 0 ? { ...(one ?? { excludeUserIds: [] }), filters } : undefined)))}
                onUnfinished={(on) =>
                  setUnfinished((before) => {
                    if (before.has(at) === on) return before;
                    const next = new Set(before);
                    if (on) next.add(at);
                    else next.delete(at);
                    return next;
                  })}
              />
            ))}
          </div>
          <DialogFooter>
            <DialogCancel type="button" variant="secondary" onClick={close}>{tCommon(readOnly ? "actions.close" : "actions.cancel")}</DialogCancel>
            {!readOnly && <Button type="button" onClick={done}>{t("done")}</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        isOpen={leaving}
        onSaveAction={done}
        onCancelAction={() => setLeaving(false)}
        onConfirmAction={onClose}
        changes={draft.filter((one, at) => JSON.stringify(one) !== JSON.stringify(value[at]) || unfinished.has(at)).length}
      />
    </>
  );
};

const Level: React.FC<{
  name: string;
  segment: Segment | undefined;
  fields: FieldDTO[] | undefined;
  loadingFields: boolean;
  places: ReturnType<typeof useOwnPlaces>;
  readOnly: boolean;
  error: string | null;
  onFilters: (filters: FilterDTO[]) => void;
  onUnfinished: (unfinished: boolean) => void;
}> = ({ name, segment, fields, loadingFields, places, readOnly, error, onFilters, onUnfinished }) => {
  const id = React.useId();
  const [first] = React.useState(segment?.filters ?? []);
  const report = React.useRef(onUnfinished);
  report.current = onUnfinished;
  const onUnfinishedChange = React.useCallback((unfinished: boolean) => report.current(unfinished), []);
  return (
    <section aria-labelledby={id} className="grid gap-x-4 gap-y-2 border-t border-divider py-5 first:border-t-0 first:pt-1 sm:grid-cols-[92px_minmax(0,1fr)]">
      <h3 id={id} className="pt-2 text-body font-medium text-primary">{name}</h3>
      <div className="min-w-0">
        {!readOnly || segment ? (
          <fieldset disabled={readOnly} className="min-w-0">
            <AudienceBuilder
              fields={fields}
              isLoadingFields={loadingFields}
              value={first}
              onChange={onFilters}
              extraOptions={places}
              mayBeEmpty
              readOnly={readOnly}
              onUnfinishedChange={onUnfinishedChange}
              aside={readOnly ? undefined : <Reach segment={segment} />}
            />
          </fieldset>
        ) : null}
        {readOnly && <div className="pt-2"><Reach segment={segment} /></div>}
        {error && <FieldError>{error}</FieldError>}
      </div>
    </section>
  );
};

/** "14 people · See who", or why nobody can say. */
const Reach: React.FC<{ segment: Segment | undefined }> = ({ segment }) => {
  const t = useTranslations("roles.other");
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const asked = segment ?? { filters: [], excludeUserIds: [] };
  const depends = dependsOnHolder(asked.filters);
  const countable = Boolean(segment) && !depends;
  const all = useSegmentResolve(asked, countable);
  const found = useSegmentResolve(asked, countable && open, useDebouncedValue(query, 250));
  if (!segment) return <span className="text-label font-normal text-tertiary">{t("nobody")}</span>;
  if (depends) return <span className="text-label font-normal text-tertiary">{t("depends")}</span>;
  if (!all.data) return all.error ? null : <NodRing size="sm" />;
  return (
    <span className="flex items-center gap-3 text-label font-normal text-secondary">
      <span role="status" className="flex items-center gap-1.5">
        <Icon icon={UserIcon} size="sm" className="size-3.5" />
        {t("count", { count: all.total })}
      </span>
      {all.total > 0 && (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger className="rounded-tag text-label text-accent-text outline-none hover:underline focus-visible:underline">
            {t("seeWho")}
          </PopoverTrigger>
          <PopoverContent align="end" className="flex w-[320px] flex-col gap-2 p-2">
            <SearchBox searchIn="people" fullWidth value={query} onChange={setQuery} />
            <ul className="flex max-h-72 flex-col overflow-y-auto">
              {found.items.map((person) => (
                <li key={person.id} className="flex shrink-0 items-center gap-2 px-2 py-1.5 text-body text-primary">
                  <PersonFace person={{ ...person, firstName: person.firstName ?? "", lastName: person.lastName ?? "" }} />
                  <span className="truncate">{displayName(person)}</span>
                </li>
              ))}
              {found.hasNextPage && (
                <li className="flex justify-center py-1">
                  <Button type="button" variant="ghost" size="sm" loading={found.isFetchingNextPage} onClick={() => void found.fetchNextPage()}>
                    {t("more")}
                  </Button>
                </li>
              )}
            </ul>
            {found.data && found.items.length === 0 && <NoResults variant="panel" />}
          </PopoverContent>
        </Popover>
      )}
    </span>
  );
};
