"use client";

import { useMemo, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { FilterPopover } from "@/components/audience/FilterPopover";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { NodRing } from "@/components/desact/nod";
import { NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields/useUserFields";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue/useDebouncedValue";
import { PersonFace } from "@/components/modules/settings/shared/PersonLine";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import type { HolidayCalendar } from "@/models/publicHolidays/holidayCalendars";
import type { Segment, UserRefDTO } from "@/models/segment/Segment";
import type { FilterDTO } from "@/models/user/fields";
import { displayName } from "@/models/user/personName";
import { useHoldCalendarPick } from "./useHoldCalendarPick";

const CALENDAR = ["calendar"];

const calendarOf = (person: UserRefDTO): string | null => {
  const has = person.extras?.calendar;
  const first: unknown = Array.isArray(has) ? has[0] : null;
  return first && typeof first === "object" && "name" in first && typeof first.name === "string" ? first.name : null;
};

/** Mounted while open. Whoever has the calendar already is not listed. */
export const AddPeopleDialog: FC<{ calendar: HolidayCalendar; onClose: () => void }> = ({ calendar, onClose }) => {
  const t = useTranslations("holidays.people");
  const tAdd = useTranslations("holidays.people.addWindow");
  const tCommon = useTranslations("common");
  const fields = useUserFields();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<FilterDTO[]>([]);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [leaving, setLeaving] = useState(false);
  const { pick, isPending, errorMessage } = useHoldCalendarPick();

  const segment = useMemo<Segment>(
    () => ({
      filters: [...filters, { field: "sys:calendar", op: "neq", value: calendar.id, includeEmpty: true }],
      excludeUserIds: [],
      drafts: "EXCLUDE",
    }),
    [filters, calendar.id],
  );
  const people = useSegmentResolve(segment, true, useDebouncedValue(query, 300), CALENDAR);
  const narrowed = query.trim() !== "" || filters.length > 0;

  const toggle = (id: string) =>
    setPicked((before) => {
      const next = new Set(before);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const close = () => {
    if (isPending) return;
    if (picked.size > 0) setLeaving(true);
    else onClose();
  };
  const add = async () => {
    const message = tAdd("done", { count: picked.size, calendar: calendar.name });
    if (await pick([...picked], { kind: "CALENDAR", calendarId: calendar.id }, message)) onClose();
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && close()}>
        <DialogContent frame="simple" className="sm:max-w-[640px]" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{tAdd("title", { calendar: calendar.name })}</DialogTitle>
          </DialogHeader>
          <div className="mt-4 flex items-center gap-3">
            <div className="relative min-w-0 flex-1">
              <Icon icon={Search01Icon} size="sm" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-primary" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("find")}
                aria-label={t("find")}
                className="pl-10"
                autoFocus
              />
            </div>
            <FilterPopover
              fields={fields.data ?? []}
              isLoadingFields={fields.isLoading}
              value={filters}
              onChange={setFilters}
              showChips={false}
            />
          </div>
          <p role="status" className="mt-4 pb-2 text-label font-normal text-secondary tabular-nums">
            {tAdd("picked", { count: picked.size })}
          </p>
          <div className="h-[290px] overflow-y-auto border-t border-divider">
            {people.error ? (
              <ErrorState compact error={people.error} onRetry={() => void people.refetch()} />
            ) : people.isLoading ? (
              <div className="flex h-full items-center justify-center"><NodRing size="md" /></div>
            ) : people.items.length === 0 ? (
              <NoResults variant="panel" title={narrowed ? tAdd("nobodyFound") : tAdd("nobody")} hint={narrowed ? undefined : ""} />
            ) : (
              <>
                <ul>
                  {people.items.map((person) => {
                    const has = calendarOf(person);
                    return (
                      <li key={person.id} className="border-b border-divider last:border-b-0">
                        <label className="flex min-h-14 cursor-pointer items-center gap-3 py-2">
                          <Checkbox checked={picked.has(person.id)} onCheckedChange={() => toggle(person.id)} disabled={isPending} />
                          <PersonFace person={person} className="size-8" />
                          <span className="min-w-0">
                            <span className="block truncate text-body font-medium text-primary">{displayName(person) || person.email}</span>
                            <span className="block truncate text-hint text-tertiary">{has ? tAdd("has", { calendar: has }) : tAdd("hasNone")}</span>
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
                {people.hasNextPage && (
                  <div className="flex justify-center py-2">
                    <Button type="button" variant="ghost" size="sm" loading={people.isFetchingNextPage} onClick={() => void people.fetchNextPage()}>
                      {tCommon("actions.showMore")}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
          <p className="mt-4 text-label font-normal text-tertiary">{tAdd("hint", { calendar: calendar.name })}</p>
          <FormError message={errorMessage} className="mt-4" />
          <DialogFooter className="mt-6">
            <DialogCancel disabled={isPending} onClick={close} />
            <Button type="button" disabled={picked.size === 0} loading={isPending} onClick={() => void add()}>
              {tAdd("confirm", { count: picked.size })}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        isOpen={leaving}
        onSaveAction={() => void add()}
        onCancelAction={() => setLeaving(false)}
        onConfirmAction={onClose}
        changes={picked.size}
      />
    </>
  );
};
