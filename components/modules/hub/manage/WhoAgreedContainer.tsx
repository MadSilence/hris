"use client";

import { PersonName } from "@/components/ui/PersonName";
import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Download04Icon, SentIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { FilterChip } from "@/components/ui/FilterChip";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { SearchBox } from "@/components/ui/SearchBox";
import { SelectionBar } from "@/components/ui/SelectionBar";
import type { AgreedPerson, AgreementTab } from "@/models/hub";
import { cn } from "@/lib/cn";
import { parseMoment, isoToday } from "@/lib/date";
import { useInvalidateHub, useWhoAgreed } from "../hooks";
import { HubBreadcrumbs, HubLoadError, HubPage, HubSegmented, HubTitle, LoadingBlock, PersonAvatar, ProgressBar, SkeletonRows, TruncatedTitle, useHubDates } from "../shared";
import { useRemind } from "./remind";
import { useAskAboutSelection } from "@/components/providers/AssistantContext";
import { toast } from "sonner";
import { AskAgainDialog } from "./AskAgainDialog";

const PAGE_SIZE = 50;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Reminded in the last 24 h: Remind is disabled for them, "Reminded today". */
export const remindedRecently = (person: Pick<AgreedPerson, "remindedAt">, now: number = Date.now()): boolean =>
  Boolean(person.remindedAt) && now - parseMoment(person.remindedAt as string).getTime() < DAY_MS;

type Filters = { department: string | null; office: string | null; q: string };

export const filterPeople = (rows: AgreedPerson[], filters: Filters): AgreedPerson[] => {
  const q = filters.q.trim().toLocaleLowerCase();
  return rows.filter(
    (r) =>
      (!filters.department || r.department === filters.department) &&
      (!filters.office || r.office === filters.office) &&
      (!q || r.name.toLocaleLowerCase().includes(q)),
  );
};

/** The export of the tab as filtered on screen — its chips and its search travel with it. */
export const exportHref = (id: string, tab: string, filters: Filters): string => {
  const params = new URLSearchParams({ tab });
  if (filters.department) params.set("department", filters.department);
  if (filters.office) params.set("office", filters.office);
  if (filters.q.trim()) params.set("q", filters.q.trim());
  return `/api/hub/manage/pages/${id}/agreements/export?${params.toString()}`;
};

/** A filter chip that opens the values the list holds. */
const ValueFilter: React.FC<{ label: string; values: string[]; value: string | null; onChange: (v: string | null) => void }> = ({
  label,
  values,
  value,
  onChange,
}) => {
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <FilterChip withArrow selected={value !== null}>
          {value ?? label}
        </FilterChip>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex max-h-72 w-60 flex-col overflow-y-auto p-1">
        {[null, ...values].map((v) => (
          <button
            key={v ?? "__all"}
            type="button"
            onClick={() => {
              onChange(v);
              setOpen(false);
            }}
            className={cn("rounded-control px-2 py-1.5 text-left text-body hover:bg-subtle", v === value && "bg-subtle font-medium")}
          >
            {v ?? label}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
};

/**
 * Who agreed: one must-read page person by person — the numbers, Not yet / Agreed, the filters, the table with
 * selection, Remind (held back for 5 s behind an Undo) and the CSV of the current tab.
 */
export const WhoAgreedContainer: React.FC<{ id: string }> = ({ id }) => {
  const t = useTranslations("hub");
  const dates = useHubDates();
  const remind = useRemind();
  const invalidate = useInvalidateHub();
  const [tab, setTab] = React.useState<AgreementTab>("NOT_YET");
  const [filters, setFilters] = React.useState<Filters>({ department: null, office: null, q: "" });
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const askAboutSelected = useAskAboutSelection("people", selected.size);
  const [pageIndex, setPageIndex] = React.useState(0);
  const query = useWhoAgreed(id, tab);
  const data = query.data;
  const [askingAgain, setAskingAgain] = React.useState(false);

  // Archiving closed what was still asked, so there is only who agreed.
  const archived = data?.archived ?? false;
  React.useEffect(() => {
    if (archived) setTab("AGREED");
  }, [archived]);

  React.useEffect(() => {
    setSelected(new Set());
    setPageIndex(0);
  }, [tab, filters]);

  const rows = filterPeople(data?.rows ?? [], filters);
  const shown = rows.slice(pageIndex * PAGE_SIZE, (pageIndex + 1) * PAGE_SIZE);
  // Selection serves Ask noddo on both tabs; Remind takes only the selected who still owe it and were not reminded today.
  const selectedToRemind = (tab === "NOT_YET" ? rows : []).filter((r) => selected.has(r.userId) && !remindedRecently(r)).map((r) => r.userId);
  const departments = Array.from(new Set((data?.rows ?? []).map((r) => r.department).filter((v): v is string => Boolean(v)))).sort();
  const offices = Array.from(new Set((data?.rows ?? []).map((r) => r.office).filter((v): v is string => Boolean(v)))).sort();
  const notYetTab = tab === "NOT_YET";

  const toggle = (userId: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });

  return (
    <HubPage>
      {data && (
        <AskAgainDialog
          open={askingAgain}
          onOpenChange={setAskingAgain}
          pageId={id}
          pageTitle={data.title}
          onAsked={() => {
            toast.success(t("agreed.askedAgain"));
            void invalidate();
          }}
        />
      )}
      <HubBreadcrumbs
        label={t("page.breadcrumb")}
        items={[
          { href: "/hub/manage", label: t("manage.title") },
          { href: "/hub/manage/pages", label: t("manage.tabs.pages") },
          ...(data && !data.archived ? [{ href: `/hub/manage/pages/${id}/edit`, label: data.title }] : []),
        ]}
      />
      <div className="mt-7 flex flex-wrap items-end gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <HubTitle>{t("agreed.title")}</HubTitle>
          {data && (
            <p className="text-body text-secondary">
              {/* Past its date, Overdue shows once, here; the rows carry no mark of their own. */}
              {data.dueOn && data.notYet > 0 && data.dueOn < isoToday()
                ? t.rich("agreed.subtitleOverdue", {
                    page: data.title,
                    date: dates.short(data.dueOn),
                    pill: (chunks) => <StatusBadge status="pending" label={React.Children.toArray(chunks).join("")} className="align-middle" />,
                  })
                : data.dueOn
                  ? t("agreed.subtitle", { page: data.title, date: dates.short(data.dueOn) })
                  : t("agreed.subtitleNoDue", { page: data.title })}
            </p>
          )}
        </div>
        {/* An archived page is a record: read and exported, not edited or asked about again. */}
        {!data?.archived && (
          <Button asChild variant="secondary">
            <Link href={`/hub/manage/pages/${id}/edit`} className="no-underline">
              {t("page.edit")}
            </Link>
          </Button>
        )}
        {data && !data.archived && (
          <Button type="button" variant="secondary" onClick={() => setAskingAgain(true)}>
            {t("agreed.askAgain")}
          </Button>
        )}
        {data && data.remindable > 0 && (
          <Button type="button" className="gap-2" onClick={() => remind(id, [], data.remindable, () => void query.refetch())}>
            <Icon icon={SentIcon} size="sm" />
            {t("agreed.remindPeople", { count: data.remindable })}
          </Button>
        )}
      </div>

      {query.isLoading ? (
        <LoadingBlock className="mt-10" skeleton={<SkeletonRows count={8} height="h-11" />} />
      ) : query.isError || !data ? (
        <HubLoadError
          className="mt-10"
          error={query.error}
          title={t("agreed.error")}
          line={t("agreed.errorLine")}
          onRetry={() => void query.refetch()}
        />
      ) : (
        <>
          <div className="mt-10 flex flex-wrap items-start gap-14">
            <div className="flex flex-col gap-2">
              <p className="flex items-baseline gap-2.5">
                <span className="text-hub-hero text-primary tabular-nums">{data.agreed}</span>
                <span className="text-hub-lead text-secondary">{t("agreed.ofNeeded", { needed: data.needed })}</span>
              </p>
              <ProgressBar value={data.agreed} max={data.needed} className="w-[360px]" />
            </div>
            <p className="mt-2.5 flex flex-col gap-0.5">
              <span className="text-hub-celebration text-primary tabular-nums">{data.notYet}</span>
              <span className="text-hint text-tertiary">
                {data.versionNo > 1 ? t("agreed.notYetPrevious", { count: data.agreedPrevious }) : t("agreed.notYet")}
              </span>
            </p>
            {data.newHires > 0 && (
              <p className="mt-2.5 flex flex-col gap-0.5">
                <span className="text-hub-celebration text-primary tabular-nums">{data.newHires}</span>
                <span className="text-hint text-tertiary">{t("agreed.newHires", { count: data.newHires })}</span>
              </p>
            )}
          </div>

          <div className="mt-11 flex min-h-8 flex-wrap items-center gap-2">
            <HubSegmented<AgreementTab>
              aria-label={t("agreed.title")}
              value={tab}
              onChange={setTab}
              options={[
                ...(archived ? [] : [{ value: "NOT_YET" as const, label: t("agreed.tabNotYet", { count: data.notYet }) }]),
                { value: "AGREED", label: t("agreed.tabAgreed", { count: data.agreed }) },
              ]}
            />
            <span aria-hidden className="h-5 w-px bg-divider" />
            <ValueFilter label={t("agreed.department")} values={departments} value={filters.department} onChange={(department) => setFilters((f) => ({ ...f, department }))} />
            <ValueFilter label={t("agreed.office")} values={offices} value={filters.office} onChange={(office) => setFilters((f) => ({ ...f, office }))} />
            <span className="ml-auto flex items-center gap-1 pl-2">
              <SearchBox searchIn="people" className="w-60" value={filters.q} onChange={(q) => setFilters((f) => ({ ...f, q }))} aria-label={t("agreed.search")} />
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button asChild variant="ghost" size="icon-sm" className="text-secondary">
                    <a href={exportHref(id, tab, filters)} download aria-label={t("agreed.export")}>
                      <Icon icon={Download04Icon} size="md" />
                    </a>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{t("agreed.export")}</TooltipContent>
              </Tooltip>
            </span>
          </div>

          {selected.size > 0 && (
            <div className="mt-4">
              <SelectionBar
                count={selected.size}
                onClear={() => setSelected(new Set())}
                onAskNoddo={askAboutSelected}
                actions={selectedToRemind.length > 0 ? [
                  {
                    key: "remind",
                    label: t("agreed.remindPeople", { count: selectedToRemind.length }),
                    icon: SentIcon,
                    onClick: () => {
                      const ids = selectedToRemind;
                      setSelected(new Set());
                      remind(id, ids, ids.length, () => void query.refetch());
                    },
                  },
                ] : []}
              />
            </div>
          )}

          <div className="mt-4">
            {(data.rows ?? []).length === 0 ? (
              notYetTab ? (
                <EmptyState scene="all-approved" title={t("agreed.everyoneAgreed")} description="" />
              ) : (
                <EmptyState compact scene="all-caught-up" title={t("toAgree.agreedEmpty")} description="" />
              )
            ) : rows.length === 0 ? (
              <NoResults
                title={t("manage.nothingMatches", { text: filters.q.trim() })}
                hint=""
              />
            ) : (
              <div className="overflow-hidden rounded-card border border-divider bg-card shadow-card">
              <table className="w-full text-body [&_td]:px-3 [&_th]:px-3">
                <thead>
                  <tr className="h-[37px] border-b border-divider text-left text-hint text-tertiary [&>th]:font-medium">
                    <th className="w-10">
                      <Checkbox
                        aria-label={t("agreed.selectAll")}
                        checked={shown.length > 0 && shown.every((r) => selected.has(r.userId))}
                        onCheckedChange={(v) => setSelected(v === true ? new Set(shown.map((r) => r.userId)) : new Set())}
                      />
                    </th>
                    <th>{t("agreed.columns.name")}</th>
                    <th>{t("agreed.columns.department")}</th>
                    <th>{t("agreed.columns.office")}</th>
                    {notYetTab ? (
                      <>
                        <th>{t("agreed.columns.lastAgreed")}</th>
                        <th>{t("agreed.columns.reminded")}</th>
                      </>
                    ) : (
                      <th>{t("agreed.columns.agreed")}</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((row) => {
                    return (
                      <tr key={row.userId} className="h-[45px] border-b border-divider last:border-b-0 hover:bg-row-hover">
                        <td>
                          <Checkbox aria-label={row.name} checked={selected.has(row.userId)} onCheckedChange={() => toggle(row.userId)} />
                        </td>
                        <td className="max-w-64">
                          <span className="flex min-w-0 items-center gap-2 text-primary">
                            <PersonAvatar person={{ name: row.name, avatarUrl: row.avatarUrl }} />
                            <PersonName id={row.userId} className="min-w-0 font-semibold">
                              <TruncatedTitle title={row.name} />
                            </PersonName>
                          </span>
                        </td>
                        <td className="text-secondary">{row.department ?? "—"}</td>
                        <td className="text-secondary">{row.office ?? "—"}</td>
                        {notYetTab ? (
                          <>
                            <td className="text-secondary tabular-nums">
                              {row.lastAgreed ? t("agreed.lastAgreed", { date: dates.short(row.lastAgreed.at) }) : "—"}
                            </td>
                            <td className="text-secondary tabular-nums">
                              {row.remindedAt && remindedRecently(row) ? t("agreed.remindedToday") : row.remindedAt ? dates.short(row.remindedAt) : "—"}
                            </td>
                          </>
                        ) : (
                          <td className="text-secondary tabular-nums">{row.agreedAt ? `${dates.long(row.agreedAt)}, ${dates.time(row.agreedAt)}` : "—"}</td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>
            )}
            {rows.length > PAGE_SIZE && (
              <div className="mt-4 flex items-center justify-end gap-3 text-label text-secondary">
                <span className="tabular-nums">
                  {t("agreed.range", { from: pageIndex * PAGE_SIZE + 1, to: Math.min(rows.length, (pageIndex + 1) * PAGE_SIZE), total: rows.length })}
                </span>
                {/* Nothing is shown disabled: no Previous on the first page, no Next on the last — hidden in place (`invisible` also leaves the tab order). */}
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className={cn(pageIndex === 0 && "invisible")}
                  onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                >
                  {t("agreed.previous")}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className={cn((pageIndex + 1) * PAGE_SIZE >= rows.length && "invisible")}
                  onClick={() => setPageIndex((p) => ((p + 1) * PAGE_SIZE < rows.length ? p + 1 : p))}
                >
                  {t("agreed.next")}
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </HubPage>
  );
};
