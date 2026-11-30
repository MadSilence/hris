"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import AssignedUsersPanel from "@/components/modules/settings/shared/AssignedUsersPanel/AssignedUsersPanel";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue";
import { TwoStepBadge } from "@/components/ui/StatusBadge";
import { useSecurityCoverage } from "@/components/modules/mfa/hooks";

/**
 * Settings → Login & SSO, beside the count the requirement covers: the people it covers and whether each has a factor
 * (FIXES_AND_FOUNDATION_PLAN.md B3; DECISIONS.md § "The week-4 build's calls — answered", A3). The same data as the
 * People table's Two-step login column, drawn in the settings' own roster panel. A reader without that column gets
 * the panel's Access denied; the counts above stay.
 */
export const TwoStepCoverageList: React.FC = () => {
  const t = useTranslations("auth");
  const [query, setQuery] = React.useState("");
  const debounced = useDebouncedValue(query.trim(), 300);
  const q = debounced.length >= 2 ? debounced : "";
  const { items, total, limited, isLoading, error, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useSecurityCoverage(q);
  const stateById = React.useMemo(() => new Map(items.map((p) => [p.id, p.twoStep])), [items]);

  return (
    <AssignedUsersPanel
      title={t("mfa.security.coverage.title")}
      description={t("mfa.security.coverage.description")}
      query={query}
      onQueryChange={setQuery}
      rows={items}
      total={total}
      limited={limited}
      isLoading={isLoading}
      error={error}
      hasMore={hasNextPage}
      isLoadingMore={isFetchingNextPage}
      onLoadMore={() => void fetchNextPage()}
      secondaryColumn={{
        header: t("mfa.security.coverage.column"),
        render: (u) => <TwoStepBadge state={stateById.get(u.id)} size="sm" />,
      }}
      empty={{ title: t("mfa.security.coverage.emptyTitle"), description: t("mfa.security.coverage.emptyDescription") }}
    />
  );
};
