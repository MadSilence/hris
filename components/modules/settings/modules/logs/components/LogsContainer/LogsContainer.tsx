"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Download04Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { LogsChips, LogsFilters } from "@/components/modules/settings/modules/logs/components/LogsFilters/LogsFilters";
import { LogsTable } from "@/components/modules/settings/modules/logs/components/LogsTable/LogsTable";
import { useActivityCatalog } from "@/components/modules/settings/modules/logs/hooks/useActivityCatalog";
import { useActivityLogs } from "@/components/modules/settings/modules/logs/hooks/useActivityLogs";
import { asksForLogins } from "@/components/modules/settings/modules/logs/utils/ordinaryLogins";
import { SettingsPage, SettingsSearchRow, SettingsSheet } from "@/components/ui/SettingsSheet";
import { logsFiltersIn, type ActivityLogFilters } from "@/models/activityLog";

/**
 * The Logs page. Read-only on purpose: a journal that can be changed from the screen that displays it is not a
 * journal. Its one other action, export, writes its own row.
 */
export const LogsContainer: React.FC = () => {
  const t = useTranslations("settings.logs");
  const tCommon = useTranslations("common");
  // A link may open the page on a question already asked; from there the filters are the page's own.
  const params = useSearchParams();
  const [filters, setFilters] = React.useState<ActivityLogFilters>(() => logsFiltersIn(params));
  const [search, setSearch] = React.useState(() => logsFiltersIn(params).search ?? "");
  const [logins, setLogins] = React.useState(false);
  const [picked, setPicked] = React.useState<Record<string, string>>({});

  // The search is part of the query key, so typing would refetch per keystroke without this.
  React.useEffect(() => {
    const timer = setTimeout(() => setFilters(({ search: _, ...rest }) => (search.trim() ? { ...rest, search } : rest)), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const asked: ActivityLogFilters = logins || asksForLogins(filters) ? filters : { ...filters, withoutLogins: "true" };
  const catalog = useActivityCatalog();
  const logs = useActivityLogs(asked);

  // A person asked for by a link is named by the lines about them.
  const personName = (id: string): string =>
    picked[id]
    ?? logs.items.find((row) => row.actorUserId === id)?.actorName
    ?? logs.items.find((row) => row.targetUserId === id)?.targetUserName
    ?? t("filters.actorUser");

  const narrowed = Object.values(filters).some(Boolean);
  const clear = () => {
    setSearch("");
    setFilters({});
  };

  const instead = logs.isError ? (
    <ErrorState error={logs.error} title={t("table.errorTitle")} message={t("table.errorText")} onRetry={() => void logs.refetch()} />
  ) : logs.items.length > 0 ? null : narrowed ? (
    <NoResults
      title={filters.search ? t("table.nothingFoundFor", { query: filters.search.trim() }) : t("table.nothingFound")}
      hint={t("table.nothingFoundHint")}
      action={<Button type="button" variant="secondary" onClick={clear}>{t("filters.clearAll")}</Button>}
    />
  ) : (
    <EmptyState scene="history" title={t("table.emptyTitle")} description={t("table.emptyDescription")} />
  );

  return (
    <SettingsPage
      title={t("title")}
      action={
        <Button variant="secondary" asChild>
          <a href={`/api/activity-logs/export${exportQuery(asked)}`}>
            <Icon icon={Download04Icon} size="md" />
            {tCommon("actions.export")}
          </a>
        </Button>
      }
    >
      <SettingsSheet className="max-w-[1100px] overflow-hidden">
        <SettingsSearchRow
          find={t("find")}
          query={search}
          onQuery={setSearch}
          tools={
            <LogsFilters
              catalog={catalog.data}
              value={filters}
              onChange={setFilters}
              onPerson={(id, name) => setPicked((names) => ({ ...names, [id]: name }))}
              personName={personName}
            />
          }
        />
        <LogsChips catalog={catalog.data} value={filters} onChange={setFilters} personName={personName} />
        <LogsTable
          items={logs.isError ? [] : logs.items}
          isLoading={logs.isLoading}
          isLoadingMore={logs.isFetchingNextPage}
          hasMore={Boolean(logs.hasNextPage)}
          onLoadMore={() => void logs.fetchNextPage()}
          catalog={catalog.data}
          narrowed={narrowed}
          instead={instead}
        />
        {!logs.isLoading && !logs.isError && !asksForLogins(filters) && (
          <p className="m-0 px-[34px] py-4 text-label font-normal text-tertiary">
            {t(logins ? "logins.shown" : "logins.hidden")}{" "}
            <button
              type="button"
              onClick={() => setLogins((now) => !now)}
              className="cursor-pointer rounded-control font-medium text-accent-text outline-none hover:underline focus-visible:shadow-focus"
            >
              {t(logins ? "logins.hide" : "logins.show")}
            </button>
          </p>
        )}
      </SettingsSheet>
    </SettingsPage>
  );
};

/** The file is what the person is looking at, so the same parameters go with it. */
const exportQuery = (filters: ActivityLogFilters): string => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  return query ? `?${query}` : "";
};
