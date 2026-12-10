"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import type { FilterDTO } from "@/models/user/fields";
import type { ReportDefinition, ReportDrilldownDTO, ReportDrilldownRequest, ReportResult } from "@/api/modules/reports/dto";
import { Avatar, AvatarFallback } from "@/components/desact/avatar";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { TruncatedText } from "@/components/ui/DataTable";
import { useDateFormatter } from "@/lib/date";
import { useReportDrilldown, useReportRun } from "../hooks";

export type DrilledPerson = { id: string; name: string; job: string; office: string; startDate: string };

const PEOPLE_COLUMNS = ["sys:first_name", "sys:last_name", "sys:job", "sys:office", "sys:hire_date"] as const;

/** The people behind a number, by id, as a list the reader's own rights cut — leavers included, a past cell has them. */
export const peopleListDefinition = (userIds: string[]): ReportDefinition => ({
  dataset: "PEOPLE",
  shape: "TABLE",
  population: { filters: [{ field: "sys:person", op: "in", values: userIds }], includeInactive: true },
  columns: [...PEOPLE_COLUMNS],
  sort: [{ by: "sys:first_name", dir: "ASC" }],
  time: { mode: "LIVE" },
  limit: userIds.length,
});

const textOf = (row: ReportResult["rows"][number], key: string): string => {
  const cell = row.fields?.[key];
  return cell?.label ?? (cell?.value === null || cell?.value === undefined ? "" : String(cell.value));
};

/** The list's rows as people, A–Z by first name. */
export const drilledPeople = (result: ReportResult | undefined): DrilledPerson[] =>
  (result?.rows ?? [])
    .map((row, i) => ({
      id: row.userId ?? String(i),
      name: [textOf(row, "sys:first_name"), textOf(row, "sys:last_name")].join(" ").trim(),
      job: textOf(row, "sys:job"),
      office: textOf(row, "sys:office"),
      startDate: textOf(row, "sys:hire_date"),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

/** "Open in People" — the People table on the same filters, a live segment. */
export const peopleTableHref = (filters: FilterDTO[]): string =>
  `/organization/people?${new URLSearchParams({ f: JSON.stringify(filters) }).toString()}`;

export type PeopleBehindNumberProps = {
  group: string;
  /** "Headcount by department · today". */
  line: string;
  drilldown?: Pick<ReportDrilldownDTO, "total" | "truncated" | "filters">;
  people?: DrilledPerson[];
  isLoading: boolean;
  error?: unknown;
  onRetry?: () => void;
  onBack: () => void;
};

/**
 * The window's second face: Back, how many people and where, Open in People when the group can be said as the People
 * table's filters, then the people. A capped list says how many it shows of how many.
 */
export const PeopleBehindNumber: React.FC<PeopleBehindNumberProps> = ({
  group,
  line,
  drilldown,
  people,
  isLoading,
  error,
  onRetry,
  onBack,
}) => {
  const t = useTranslations("reports.window.people");
  const formatDate = useDateFormatter();
  const total = drilldown?.total ?? people?.length ?? 0;
  const filters = drilldown?.filters;
  const shown = people?.length ?? 0;
  return (
    <div data-slot="report-people" className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-start justify-between gap-4 pt-7 pr-7 pl-10">
        <span className="flex min-w-0 items-start gap-2">
          <Button type="button" variant="ghost" size="icon" aria-label={t("back")} onClick={onBack} className="-ml-2.5 shrink-0">
            <Icon icon={ArrowLeft01Icon} className="text-secondary" />
          </Button>
          <span className="flex min-w-0 flex-col gap-1">
            <h2 className="text-dialog-title text-primary">
              {group ? t("title", { count: total, group }) : t("titleNoGroup", { count: total })}
            </h2>
            <span className="text-body text-secondary">{line}</span>
          </span>
        </span>
        {filters && filters.length > 0 ? (
          <Button asChild variant="secondary" className="mr-11 shrink-0">
            <Link href={peopleTableHref(filters)}>{t("openInPeople")}</Link>
          </Button>
        ) : null}
      </div>
      <div className="scroll-fade scroll-thumb mt-10 min-h-0 flex-1 overflow-y-auto px-10 pb-6">
        {error ? (
          <ErrorState error={error} compact onRetry={onRetry} />
        ) : isLoading || !people ? (
          <div aria-hidden className="flex flex-col gap-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        ) : (
          <>
            {drilldown?.truncated ? (
              <p data-slot="report-people-truncated" className="mb-4 rounded-popover bg-mist px-3.5 py-2.5 text-label font-normal text-secondary">
                {filters && filters.length > 0 ? t("truncatedOpen", { shown, total }) : t("truncated", { shown, total })}
              </p>
            ) : null}
            <table className="w-full table-fixed border-collapse text-left">
              <colgroup>
                <col className="w-[34%]" />
                <col className="w-[26%]" />
                <col className="w-[20%]" />
                <col />
              </colgroup>
              <thead>
                <tr className="h-9 border-b border-divider">
                  <th scope="col" className="pr-4 text-hint font-medium text-tertiary">{t("name")}</th>
                  <th scope="col" className="pr-4 text-hint font-medium text-tertiary">{t("jobTitle")}</th>
                  <th scope="col" className="pr-4 text-hint font-medium text-tertiary">{t("office")}</th>
                  <th scope="col" className="pr-4 text-hint font-medium text-tertiary">{t("startDate")}</th>
                </tr>
              </thead>
              <tbody>
                {people.map((p) => (
                  <tr key={p.id} className="h-11 border-b border-divider">
                    <td className="pr-4">
                      <Link href={`/organization/people/${encodeURIComponent(p.id)}`} className="flex min-w-0 items-center gap-2.5 no-underline">
                        <Avatar className="size-6">
                          <AvatarFallback name={p.name} />
                        </Avatar>
                        <TruncatedText text={p.name} className="text-body font-medium text-primary" />
                      </Link>
                    </td>
                    <td className="pr-4"><TruncatedText text={p.job} className="block text-body text-secondary" /></td>
                    <td className="pr-4"><TruncatedText text={p.office} className="block text-body text-secondary" /></td>
                    <td className="pr-4 text-body text-secondary tabular-nums">
                      {/^\d{4}-\d{2}-\d{2}$/.test(p.startDate) ? formatDate(p.startDate, { style: "medium" }) : p.startDate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
};

/** The people behind one group: the drill-down's ids, then their names, jobs and offices under the reader's rights. */
export const ReportPeopleView: React.FC<{
  request: ReportDrilldownRequest;
  group: string;
  line: string;
  onBack: () => void;
}> = ({ request, group, line, onBack }) => {
  const drill = useReportDrilldown(request);
  const ids = drill.data?.userIds ?? [];
  const list = useReportRun(ids.length > 0 ? peopleListDefinition(ids) : null);
  const people = drill.data && ids.length === 0 ? [] : list.data ? drilledPeople(list.data) : undefined;
  return (
    <PeopleBehindNumber
      group={group}
      line={line}
      drilldown={drill.data}
      people={people}
      isLoading={drill.isLoading || (ids.length > 0 && list.isLoading)}
      error={drill.error ?? list.error ?? undefined}
      onRetry={() => {
        void drill.refetch();
        if (ids.length > 0) void list.refetch();
      }}
      onBack={onBack}
    />
  );
};
