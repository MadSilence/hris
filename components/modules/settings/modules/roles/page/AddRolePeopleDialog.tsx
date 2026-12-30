"use client";

import * as React from "react";
import { Calendar03Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { describeSkips } from "@/components/audience/assignment/assignmentSkips";
import { useApplyAssignment } from "@/components/audience/assignment/hooks/useAssignment";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { NodRing } from "@/components/desact/nod";
import { NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { usePeopleSearchInfinite } from "@/components/modules/organization/hooks/usePeopleSearch";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { PersonFace } from "@/components/modules/settings/shared/PersonLine";
import { SettingsField } from "@/components/modules/settings/shared/SettingsSheet";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { DatePicker } from "@/components/ui/DatePicker";
import { cn } from "@/lib/cn";
import { useDateFormatter, isoToday } from "@/lib/date";
import { showSuccess } from "@/lib/errors/errorToast";
import type { Role } from "@/models/role/Role";
import { displayName } from "@/models/user/personName";
import { rolesQueryKeys } from "../utils/rolesQueryKeys";
import { useHint } from "@/components/modules/hints";

/** Mounted while open. Whoever has the role already is listed, so nobody looks for them in vain. */
export const AddRolePeopleDialog: React.FC<{ role: Role; onClose: () => void; onByRule: () => void }> = ({ role, onClose, onByRule }) => {
  const t = useTranslations("roles.add");
  const tPeople = useTranslations("roles.people");
  const tCommon = useTranslations("common");
  const tErrors = useTranslations("errors");
  const tAccess = useTranslations("access");
  const formatDate = useDateFormatter();
  const [query, setQuery] = React.useState("");
  const settled = useDebouncedValue(query.trim(), 250);
  const people = usePeopleSearchInfinite({
    limit: 50,
    // The search starts at two letters.
    q: settled.length >= 2 ? settled : null,
    sortField: "first_name",
    sortDir: "asc",
    selectedFields: null,
    filters: null,
  });
  const add = useApplyAssignment("/roles", role.id, [rolesQueryKeys.roles()]);
  // A joiner may get a role ahead of their first day; the server passes over a person who left.
  const shown = people.items.filter((person) => person.status !== "ARCHIVED");
  const [picked, setPicked] = React.useState<ReadonlySet<string>>(new Set());
  const [dates, setDates] = React.useState<{ from: string; until: string } | null>(null);
  const [tried, setTried] = React.useState(false);
  const [leaving, setLeaving] = React.useState(false);
  const today = isoToday();
  const datesHint = useHint("role-dates", !dates);
  const wrongOrder = Boolean(dates?.until && dates.until < (dates.from || today));

  const close = () => {
    if (add.isPending) return;
    if (picked.size > 0 && !skipped) setLeaving(true);
    else onClose();
  };
  const submit = async () => {
    setTried(true);
    if (wrongOrder) return;
    const from = dates?.from || today;
    try {
      const result = await add.mutateAsync({
        targetType: "USER",
        targetPayload: { userIds: [...picked] },
        effectiveFrom: dates ? from : null,
        effectiveTo: dates?.until || null,
      });
      const failed = result.failed[0];
      if (failed && result.created.length === 0) {
        setRefusal(failed.errorDetail ?? tErrors("fallback"));
        return;
      }
      const passedOver = describeSkips(result.skipped ?? [], tAccess);
      if (passedOver) {
        setSkipped(passedOver);
        return;
      }
      const count = result.created.length;
      showSuccess(from > today
        ? t("planned", { count, role: role.name, date: formatDate(from, { style: "medium" }) })
        : t("added", { count, role: role.name }));
      onClose();
    } catch {
      // Said above the buttons.
    }
  };
  const [refusal, setRefusal] = React.useState<string | null>(null);
  const [skipped, setSkipped] = React.useState<string | null>(null);

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && close()}>
        <DialogContent className="sm:max-w-[560px]" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{t("title", { role: role.name })}</DialogTitle>
          </DialogHeader>
          {skipped ? <p className="m-0 text-body text-primary">{skipped}</p> : <>
          <div className="relative">
            <Icon icon={Search01Icon} size="sm" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-primary" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={tPeople("find")}
              aria-label={tPeople("find")}
              className="pl-10"
              autoFocus
            />
          </div>
          <div className="h-[312px] overflow-y-auto">
            {people.error ? (
              <ErrorState error={people.error} compact onRetry={() => void people.refetch()} />
            ) : !people.data ? (
              <div className="flex h-full items-center justify-center"><NodRing size="md" /></div>
            ) : shown.length === 0 && !people.hasNextPage ? (
              <NoResults variant="panel" title={settled ? tCommon("emptyState.nothingCalled", { query: settled }) : undefined} />
            ) : (
              <ul>
                {shown.map((person) => {
                  const has = (person.roles ?? []).some((one) => one.id === role.id);
                  return (
                    <li key={person.id} className="border-b border-divider last:border-b-0">
                      <label className={cn("flex h-[51px] items-center gap-3 text-body", has ? "opacity-50" : "cursor-pointer")}>
                        {has ? (
                          <span aria-hidden className="size-4 shrink-0" />
                        ) : (
                          <Checkbox
                            checked={picked.has(person.id)}
                            disabled={add.isPending}
                            onCheckedChange={() => setPicked((before) => {
                              const next = new Set(before);
                              if (!next.delete(person.id)) next.add(person.id);
                              return next;
                            })}
                          />
                        )}
                        <PersonFace person={person} className="size-7" />
                        <span className="min-w-0 flex-1 truncate font-medium text-primary">{displayName(person) || person.email}</span>
                        <span className="max-w-[45%] shrink-0 truncate text-label font-normal text-secondary">
                          {has ? t("already") : person.department?.name}
                        </span>
                      </label>
                    </li>
                  );
                })}
                {people.hasNextPage && (
                  <li className="flex justify-center py-2">
                    <Button type="button" variant="ghost" size="sm" loading={people.isFetchingNextPage} onClick={() => void people.fetchNextPage()}>
                      {tPeople("more")}
                    </Button>
                  </li>
                )}
              </ul>
            )}
          </div>
          {dates ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <SettingsField label={t("from")}>
                <DatePicker ariaLabel={t("from")} value={dates.from} min={today} onChange={(from) => setDates({ ...dates, from })} disabled={add.isPending} />
              </SettingsField>
              <SettingsField label={t("until")} hint={t("untilHint")} error={tried && wrongOrder ? t("order") : null}>
                <DatePicker
                  ariaLabel={t("until")}
                  value={dates.until}
                  min={dates.from || today}
                  invalid={tried && wrongOrder}
                  onChange={(until) => setDates({ ...dates, until })}
                  disabled={add.isPending}
                />
              </SettingsField>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <Button type="button" {...datesHint} variant="link" size="sm" className="px-0 text-accent-text" onClick={() => setDates({ from: today, until: "" })}>
                <Icon icon={Calendar03Icon} size="sm" />
                {t("forAWhile")}
              </Button>
              <Button type="button" variant="link" size="sm" className="px-0 text-secondary" onClick={onByRule}>{t("rules")}</Button>
            </div>
          )}
          <FormError message={add.error?.message ?? refusal} />
          </>}
          <DialogFooter>
            {skipped ? <Button type="button" onClick={onClose}>{tCommon("actions.done")}</Button> : <>
            <DialogCancel type="button" variant="secondary" disabled={add.isPending} onClick={close}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="button" disabled={picked.size === 0} loading={add.isPending} onClick={() => void submit()}>
              {picked.size === 0 ? t("button") : t("submit", { count: picked.size })}
            </Button>
            </>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        isOpen={leaving}
        onSaveAction={() => { setLeaving(false); void submit(); }}
        onCancelAction={() => setLeaving(false)}
        onConfirmAction={onClose}
        changes={picked.size}
      />
    </>
  );
};
