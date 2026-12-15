"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { PinIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/desact/tabs";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import PageTitle from "@/components/layout/PageTitle";
import { FilterChip } from "@/components/ui/FilterChip";
import { SearchBox } from "@/components/ui/SearchBox";
import { cn } from "@/lib/cn";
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
import { NoReportsMatch } from "./NoReportsMatch";
import { isMine, SavedReportsTab } from "./SavedReportsTab";
import { useSectionInView } from "./useInView";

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
const OverviewTab: React.FC<{ query: string; onClearSearch: () => void; onNewReport?: () => void }> = ({
  query,
  onClearSearch,
  onNewReport,
}) => {
  const t = useTranslations("reports");
  const ready = useReadyReports();
  const { pins } = usePinnedReports();
  const searching = query.trim().length > 0;

  const byKey = React.useMemo(() => new Map(ready.reports.map((r) => [r.key, r])), [ready.reports]);
  // While the ready reports are read, every pin holds its place as a skeleton rather than appearing late.
  const pinnedItems = ready.isLoading ? pins : pins.filter((p) => byKey.has(p) || isSavedReportId(p));
  const found = searching ? ready.reports.filter((r) => matchesQuery(r.name, query)) : ready.reports;
  const sections = ready.categories
    .map((category) => ({ category, reports: reportsOf(found, category) }))
    .filter((s) => !searching || s.reports.length > 0);
  const showPinned = !searching && pinnedItems.length > 0;
  const chips: SectionId[] = [...(showPinned ? (["PINNED"] as const) : []), ...sections.map((s) => s.category)];
  const inView = useSectionInView(chips.map(sectionAnchor));

  const goTo = (id: SectionId) => {
    document.getElementById(sectionAnchor(id))?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (ready.error && !ready.data) return <ErrorState error={ready.error} />;
  const nothingFound = searching && !ready.isLoading && sections.length === 0;

  return (
    <div className="flex flex-col gap-5">
      {nothingFound ? null : <ReportNumbers />}
      {nothingFound ? (
        <NoReportsMatch query={query} onClearSearch={onClearSearch} onNewReport={onNewReport} />
      ) : (
        <>
          {/* The chips stay on top while the page scrolls; the cards fade out under them rather than meet a hard edge. */}
          <div className="sticky top-0 z-20 -mx-1 bg-page after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-10 after:bg-linear-to-b after:from-page after:to-transparent after:content-['']">
            <nav aria-label={t("overview.chipsLabel")} className="flex gap-2 overflow-x-auto px-1 py-2">
              {chips.map((id) => (
                <FilterChip
                  key={id}
                  selected={inView === sectionAnchor(id)}
                  noCheck
                  onClick={() => goTo(id)}
                  className={cn("leading-5", inView !== sectionAnchor(id) && "text-secondary")}
                >
                  {id === "PINNED" ? <Icon icon={PinIcon} size="sm" className="size-3.5" /> : null}
                  {t(`categories.${id}.name`)}
                </FilterChip>
              ))}
            </nav>
          </div>
          <div className="flex flex-col gap-7">
            {showPinned ? (
              <ReportSection id={sectionAnchor("PINNED")} name={t("categories.PINNED.name")} line={t("categories.PINNED.line")}>
                <CardGrid>
                  {pinnedItems.map((id) => {
                    const report = byKey.get(id);
                    if (report) return <ReadyReportCard key={id} report={report} />;
                    if (isSavedReportId(id)) return <SavedReportCard key={id} id={id} />;
                    return <Skeleton key={id} className="h-[348px] rounded-report" />;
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

/** A tab's count: quieter and smaller than its label. */
const TabCount: React.FC<{ count: number }> = ({ count }) => (
  <span className="text-hint leading-5 font-medium text-tertiary tabular-nums">{count}</span>
);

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
            <TabsTrigger value="mine" className="gap-1.5">
              {t("tabs.mine")}
              <TabCount count={mine} />
            </TabsTrigger>
            <TabsTrigger value="shared" className="gap-1.5">
              {t("tabs.shared")}
              <TabCount count={shared} />
            </TabsTrigger>
          </TabsList>
          <SearchBox searchIn="reports"
            value={query}
            onChange={setQuery}
            aria-label={t("search.label")}
            size="md"
            className="w-[260px] @max-[1000px]/page:w-[200px]"
          />
        </div>
        <TabsContent value="overview" className="mt-5">
          <OverviewTab query={query} onClearSearch={() => setQuery("")} onNewReport={onNewReport} />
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
