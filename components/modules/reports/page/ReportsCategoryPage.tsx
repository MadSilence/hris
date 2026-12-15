"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { AccessDenied } from "@/components/auth";
import { ErrorState } from "@/components/feedback/ErrorState";
import PageTitle from "@/components/layout/PageTitle";
import { SearchBox } from "@/components/ui/SearchBox";
import { previousScreen } from "@/lib/navigation/backTrail";
import { matchesQuery, reportsOf, type ReportCategory } from "../ready/readyReports";
import { ReadyReportCard, useReadyReports } from "./readyCards";
import { CardGrid } from "./ReportSection";
import { NoReportsMatch } from "./NoReportsMatch";

/** Back to where the reader came from — Overview, a chip's place on it — or to Overview when opened directly. */
const BackButton: React.FC = () => {
  const t = useTranslations("reports.category");
  const [href, setHref] = React.useState("/reports");
  React.useEffect(() => setHref(previousScreen()?.url ?? "/reports"), []);
  return (
    <Button asChild variant="ghost" size="icon" aria-label={t("back")}>
      <Link href={href} scroll={href === "/reports" ? undefined : false}>
        <Icon icon={ArrowLeft01Icon} className="text-secondary" />
      </Link>
    </Button>
  );
};

/** All reports of one category, two to a row, with a search inside it and New report beside it. */
export const ReportsCategoryPage: React.FC<{ category: ReportCategory; onNewReport?: () => void }> = ({ category, onNewReport }) => {
  const t = useTranslations("reports");
  const ready = useReadyReports();
  const [query, setQuery] = React.useState("");
  const all = reportsOf(ready.reports, category);
  const shown = query.trim() ? all.filter((r) => matchesQuery(r.name, query)) : all;
  const name = t(`categories.${category}.name`);

  if (category === "PAY" && !ready.seesPay) return <AccessDenied />;

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-6">
        <span className="flex min-w-0 items-center gap-3">
          <BackButton />
          <PageTitle>{name}</PageTitle>
          {ready.isLoading ? null : (
            <span className="inline-flex h-[22px] shrink-0 items-center rounded-tag bg-divider px-2 text-hint leading-5 text-secondary">
              {t("category.count", { count: all.length })}
            </span>
          )}
        </span>
        <span className="flex shrink-0 items-center gap-3">
          <SearchBox
            searchIn={{ name }}
            value={query}
            onChange={setQuery}
            size="md"
            className="w-[260px] @max-[1000px]/page:w-[200px]"
          />
          {onNewReport ? (
            <Button type="button" glyph="add" onClick={onNewReport}>
              {t("page.newReport")}
            </Button>
          ) : null}
        </span>
      </div>
      <p className="mt-2 pl-12 text-card-title font-normal text-secondary">
        {t("category.line", { line: t(`categories.${category}.line`) })}
      </p>
      <div className="mt-6">
        {ready.error && !ready.data ? (
          <ErrorState error={ready.error} />
        ) : ready.isLoading ? (
          <CardGrid>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[348px] rounded-report" />
            ))}
          </CardGrid>
        ) : shown.length === 0 ? (
          <NoReportsMatch query={query} onClearSearch={() => setQuery("")} onNewReport={onNewReport} />
        ) : (
          <CardGrid>
            {shown.map((report) => (
              <ReadyReportCard key={report.key} report={report} />
            ))}
          </CardGrid>
        )}
      </div>
    </div>
  );
};
