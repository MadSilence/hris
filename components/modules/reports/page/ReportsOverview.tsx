"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { PinIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/desact/tabs";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import PageTitle from "@/components/layout/PageTitle";
import { FilterChip } from "@/components/ui/FilterChip";
import { SearchBox } from "@/components/ui/SearchBox";
import { useReports } from "../hooks";
import {
  categorySlug,
  isSavedReportId,
  matchesQuery,
  OVERVIEW_PER_CATEGORY,
  reportsOf,
  type ReadyReport,
  type ReportCategory,
} from "../ready/readyReports";
import { usePinnedReports } from "../ready/usePinnedReports";
import { ReadyReportCard, SavedReportCard, useReadyReports } from "./readyCards";
import { ReportNumbers } from "./ReportNumbers";
import { CardGrid, ReportSection } from "./ReportSection";
import { isMine, SavedReportsTab } from "./SavedReportsTab";

type SectionId = "PINNED" | ReportCategory;

const sectionAnchor = (id: SectionId) => `reports-${id.toLowerCase().replace(/_/g, "-")}`;

const CardsSkeleton: React.FC = () => (
  <CardGrid>
    {[0, 1, 2, 3].map((i) => (
      <Skeleton key={i} className="h-[348px] rounded-report" />
    ))}
  </CardGrid>
);

/** The Overview tab: the numbers, what the reader pinned, then each category's first four reports. */
const OverviewTab: React.FC<{ query: string; onClearSearch: () => void }> = ({ query, onClearSearch }) => {
  const t = useTranslations("reports");
  const ready = useReadyReports();
  const { pins } = usePinnedReports();
  const [active, setActive] = React.useState<SectionId | null>(null);
  const searching = query.trim().length > 0;

  const byKey = React.useMemo(() => new Map(ready.reports.map((r) => [r.key, r])), [ready.reports]);
  const pinnedItems = pins.filter((p) => byKey.has(p) || isSavedReportId(p));
  const found = searching ? ready.reports.filter((r) => matchesQuery(r.name, query)) : ready.reports;
  const sections = ready.categories
    .map((category) => ({ category, reports: reportsOf(found, category) }))
    .filter((s) => !searching || s.reports.length > 0);
  const showPinned = !searching && pinnedItems.length > 0;
  const chips: SectionId[] = [...(showPinned ? (["PINNED"] as const) : []), ...sections.map((s) => s.category)];

  const goTo = (id: SectionId) => {
    setActive(id);
    document.getElementById(sectionAnchor(id))?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (ready.error && !ready.data) return <ErrorState error={ready.error} />;

  return (
    <div className="flex flex-col gap-5">
      <ReportNumbers />
      {searching && !ready.isLoading && sections.length === 0 ? (
        <NoResults
          title={t("search.noneTitle", { query: query.trim() })}
          hint={t("search.noneLine")}
          action={
            <Button type="button" variant="secondary" size="sm" onClick={onClearSearch}>
              {t("search.clear")}
            </Button>
          }
        />
      ) : (
        <>
          <nav
            aria-label={t("overview.chipsLabel")}
            className="sticky top-0 z-20 -mx-1 flex gap-2 overflow-x-auto bg-page px-1 py-2"
          >
            {chips.map((id) => (
              <FilterChip key={id} selected={active === id} noCheck onClick={() => goTo(id)}>
                {id === "PINNED" ? <Icon icon={PinIcon} size="sm" className="size-3.5" /> : null}
                {t(`categories.${id}.name`)}
              </FilterChip>
            ))}
          </nav>
          <div className="flex flex-col gap-7">
            {showPinned ? (
              <ReportSection id={sectionAnchor("PINNED")} name={t("categories.PINNED.name")} line={t("categories.PINNED.line")}>
                <CardGrid>
                  {pinnedItems.map((id) => {
                    const report = byKey.get(id);
                    return report ? (
                      <ReadyReportCard key={id} report={report} />
                    ) : (
                      <SavedReportCard key={id} id={id} />
                    );
                  })}
                </CardGrid>
              </ReportSection>
            ) : null}
            {sections.map(({ category, reports }) => (
              <ReportSection
                key={category}
                id={sectionAnchor(category)}
                name={t(`categories.${category}.name`)}
                line={t(`categories.${category}.line`)}
                total={reports.length}
                shown={OVERVIEW_PER_CATEGORY}
                allHref={`/reports/category/${categorySlug(category)}`}
              >
                {ready.isLoading ? (
                  <CardsSkeleton />
                ) : (
                  <CardGrid>
                    {reports.slice(0, OVERVIEW_PER_CATEGORY).map((report: ReadyReport) => (
                      <ReadyReportCard key={report.key} report={report} />
                    ))}
                  </CardGrid>
                )}
              </ReportSection>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

/**
 * Sidebar → Company → Reports: the title, the three tabs with the search beside them, and Overview under them.
 * "New report" waits for the builder; until it exists the page has no button that goes nowhere.
 */
export const ReportsOverview: React.FC<{ onNewReport?: () => void }> = ({ onNewReport }) => {
  const t = useTranslations("reports");
  const [query, setQuery] = React.useState("");
  const saved = useReports();
  const mine = (saved.data ?? []).filter(isMine).length;
  const shared = (saved.data ?? []).length - mine;

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-6">
        <PageTitle>{t("page.title")}</PageTitle>
        {onNewReport ? (
          <Button type="button" glyph="add" onClick={onNewReport}>
            {t("page.newReport")}
          </Button>
        ) : null}
      </div>
      <Tabs defaultValue="overview" className="mt-7">
        <div className="flex items-center justify-between gap-6">
          <TabsList>
            <TabsTrigger value="overview">{t("tabs.overview")}</TabsTrigger>
            <TabsTrigger value="mine">{t("tabs.mine", { count: mine })}</TabsTrigger>
            <TabsTrigger value="shared">{t("tabs.shared", { count: shared })}</TabsTrigger>
          </TabsList>
          <SearchBox
            value={query}
            onChange={setQuery}
            aria-label={t("search.label")}
            size="md"
            className="w-[260px] panel-open:w-[200px]"
          />
        </div>
        <TabsContent value="overview" className="mt-5">
          <OverviewTab query={query} onClearSearch={() => setQuery("")} />
        </TabsContent>
        {(["mine", "shared"] as const).map((tab) => (
          <TabsContent key={tab} value={tab} className="mt-6">
            <SavedReportsTab
              tab={tab}
              reports={saved.data}
              isLoading={saved.isLoading}
              error={saved.error}
              onRetry={() => void saved.refetch()}
              query={query}
              onClearSearch={() => setQuery("")}
              onNewReport={onNewReport}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

/** Reports for someone without the right to read them. */
export const ReportsNoAccess: React.FC = () => {
  const t = useTranslations("reports.page");
  return (
    <div className="flex h-(--page-fill-height) min-h-0 flex-col">
      <PageTitle>{t("title")}</PageTitle>
      <EmptyState
        scene="analytics"
        title={t("noAccess")}
        description={t("noAccessLine")}
        action={
          <Button asChild variant="secondary">
            <Link href="/dashboard">{t("goHome")}</Link>
          </Button>
        }
      />
    </div>
  );
};
