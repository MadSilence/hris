"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Download01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { SearchBox } from "@/components/ui/SearchBox";
import { Button } from "@/components/desact/button";
import { ErrorState } from "@/components/feedback/ErrorState";
import { LogsFilters } from "@/components/modules/settings/modules/logs/components/LogsFilters/LogsFilters";
import { LogsTable } from "@/components/modules/settings/modules/logs/components/LogsTable/LogsTable";
import { useActivityCatalog } from "@/components/modules/settings/modules/logs/hooks/useActivityCatalog";
import { useActivityLogs } from "@/components/modules/settings/modules/logs/hooks/useActivityLogs";
import { logsFiltersIn, type ActivityLogFilters } from "@/models/activityLog";

/**
 * The Logs page. Read-only on purpose: a journal that can be changed from the screen that displays it is not a
 * journal. Its one other action, export, writes its own row.
 */
export const LogsContainer: React.FC = () => {
  const tCommon = useTranslations("common");
  // A link may open the page on a question already asked; from there the filters are the page's own.
  const params = useSearchParams();
  const [filters, setFilters] = React.useState<ActivityLogFilters>(() => logsFiltersIn(params));
  const [search, setSearch] = React.useState(() => logsFiltersIn(params).search ?? "");

  // The search is part of the query key, so typing would refetch per keystroke without this.
  React.useEffect(() => {
    const timer = setTimeout(() => setFilters((current) => ({ ...current, search: search || undefined })), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const catalog = useActivityCatalog();
  const logs = useActivityLogs(filters);

  if (logs.isError) {
    return <ErrorState error={logs.error} onRetry={() => void logs.refetch()}/>;
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex items-start justify-between gap-4">
        {/* More filters than one line holds: they wrap, where the toolbar of a list would scroll them out of sight. */}
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <SearchBox searchIn="logs" value={search} onChange={setSearch} />
          <LogsFilters
            catalog={catalog.data}
            value={filters}
            onChange={(next) => setFilters({ ...next, search: search || undefined })}
          />
        </div>
        <Button variant="secondary" size="sm" asChild className="shrink-0">
          <a href={`/api/activity-logs/export${exportQuery(filters)}`}>
            <Icon icon={Download01Icon} size="sm" />
            {tCommon("actions.export")}
          </a>
        </Button>
      </div>

      <LogsTable
        items={logs.items}
        isLoading={logs.isLoading}
        isLoadingMore={logs.isFetchingNextPage}
        hasMore={Boolean(logs.hasNextPage)}
        onLoadMore={() => void logs.fetchNextPage()}
        query={search}
        catalog={catalog.data}
      />
    </div>
  );
};

/** The file is the filter the person is looking at, so the same parameters go with it. */
const exportQuery = (filters: ActivityLogFilters): string => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  return query ? `?${query}` : "";
};
