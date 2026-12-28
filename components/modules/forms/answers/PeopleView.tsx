"use client";

import { PersonName } from "@/components/ui/PersonName";
import * as React from "react";
import { useTranslations } from "next-intl";
import { Clock01Icon, Notification03Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Skeleton } from "@/components/desact/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/desact/table";
import { ErrorState } from "@/components/feedback/ErrorState";
import { PersonAvatar } from "@/components/modules/automations/shared";
import { FilterChip } from "@/components/ui/FilterChip";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useShortDates } from "@/lib/date";
import type { SendingPerson } from "@/models/forms";
import { filterPeople, type PeopleChip } from "./answersMath";

/**
 * Who got the form, A–Z: answered or waiting. Remind on a waiting row that may be reminded today; See answers on an
 * answered one the reader may open, unless the sending is anonymous.
 */
export const PeopleView: React.FC<{
  people: SendingPerson[] | undefined;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  anonymous: boolean;
  canRemind: boolean;
  reminding: ReadonlySet<string>;
  onRemind: (person: SendingPerson) => void;
  onSeeAnswers: (person: SendingPerson) => void;
}> = ({ people, isLoading, error, onRetry, anonymous, canRemind, reminding, onRemind, onSeeAnswers }) => {
  const t = useTranslations("formsAnswers.answers.people");
  const tAnswers = useTranslations("formsAnswers.answers");
  const dates = useShortDates();
  const [chip, setChip] = React.useState<PeopleChip>("ALL");
  const [query, setQuery] = React.useState("");

  if (error) return <ErrorState compact error={error} title={tAnswers("error.title")} onRetry={onRetry} />;

  const all = people ?? [];
  const waiting = all.filter((p) => !p.answered).length;
  const list = filterPeople(all, chip, query);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-[280px]">
          <Icon icon={Search01Icon} size="sm" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-tertiary" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("search")} aria-label={t("search")} className="pl-9" />
        </div>
        <FilterChip selected={chip === "ALL"} noCheck onClick={() => setChip("ALL")}>
          {t("all")}
        </FilterChip>
        <FilterChip selected={chip === "WAITING"} count={waiting} onClick={() => setChip("WAITING")}>
          {t("waiting")}
        </FilterChip>
        <FilterChip selected={chip === "ANSWERED"} count={all.length - waiting} onClick={() => setChip("ANSWERED")}>
          {t("answered")}
        </FilterChip>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("columns.person")}</TableHead>
            <TableHead>{t("columns.team")}</TableHead>
            <TableHead>{t("columns.status")}</TableHead>
            <TableHead>{t("columns.answeredOn")}</TableHead>
            <TableHead className="w-36" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading
            ? [0, 1, 2, 3, 4].map((i) => (
                <TableRow key={i}>
                  <TableCell colSpan={5}>
                    <Skeleton className="h-9 w-full" />
                  </TableCell>
                </TableRow>
              ))
            : list.map((p) => {
                const name = p.person?.name ?? t("formerPerson");
                const userId = p.person?.id;
                return (
                  <TableRow key={p.recipientId} className="group">
                    <TableCell>
                      <span className="flex min-w-0 items-center gap-2.5">
                        <PersonAvatar name={name} avatarUrl={p.person?.avatarUrl} size={32} />
                        <span className="flex min-w-0 flex-col">
                          <PersonName id={userId} name={name} className="truncate text-body font-medium text-primary" />
                          {p.person?.jobTitle && <span className="truncate text-hint text-tertiary">{p.person.jobTitle}</span>}
                        </span>
                      </span>
                    </TableCell>
                    <TableCell className="text-secondary">{p.person?.team ?? "—"}</TableCell>
                    <TableCell>
                      {p.answered ? (
                        <StatusBadge status="approved" icon={Tick02Icon} label={t("answered")} />
                      ) : (
                        <StatusBadge status="inactive" icon={Clock01Icon} label={t("waiting")} />
                      )}
                    </TableCell>
                    <TableCell className="text-secondary tabular-nums">{p.answeredAt ? dates.date(p.answeredAt, { weekday: true }) : "—"}</TableCell>
                    <TableCell className="text-right">
                      <span className="opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                        {p.answered && !anonymous && p.mayRead && (
                          <Button type="button" variant="secondary" size="sm" aria-label={t("seeAnswersNamed", { name })} onClick={() => onSeeAnswers(p)}>
                            {t("seeAnswers")}
                          </Button>
                        )}
                        {!p.answered && canRemind && p.remindable && userId && (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            aria-label={t("remindNamed", { name })}
                            loading={reminding.has(userId)}
                            onClick={() => onRemind(p)}
                          >
                            <Icon icon={Notification03Icon} size="sm" />
                            {t("remind")}
                          </Button>
                        )}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
          {!isLoading && list.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="py-8 text-center text-body text-tertiary">
                {query.trim() ? t("noMatch", { query: query.trim() }) : t("nobody")}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};
