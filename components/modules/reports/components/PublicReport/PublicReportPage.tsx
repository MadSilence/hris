"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Calendar03Icon, Clock01Icon, InformationCircleIcon, Unlink04Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { CompanyBand, GuestFooter, type GuestBrand } from "@/components/ui/GuestPage";
import { buildChart, ReportChart, ReportTable, tableOf } from "@/components/modules/reports/charts";
import { LinkLoadFailed } from "@/components/feedback/LinkLoadFailed";
import { useDateFormatter } from "@/lib/date";
import { lastDayOfLink } from "@/components/modules/reports/components/ReportShare";
import type { ReportPublicDTO } from "@/api/modules/reports/dto";

/** A guest's page: the company's band, the content, "Made with noddo" — the signing link pages' shell. */
const Shell: React.FC<{ brand: GuestBrand; children: React.ReactNode }> = ({ brand, children }) => {
  const t = useTranslations("share");
  return (
    <div className="flex min-h-screen flex-col bg-card">
      <div className="hidden sm:contents">
        <CompanyBand brand={brand} />
      </div>
      <div className="contents sm:hidden">
        <CompanyBand brand={brand} compact />
      </div>
      {children}
      <GuestFooter label={t("publicPage.madeWith")} />
    </div>
  );
};

/** A link that shows nothing: expired, or turned off and never there — one page for both of the latter. */
const DeadReportLink: React.FC<{ brand: GuestBrand; expired: boolean }> = ({ brand, expired }) => {
  const t = useTranslations("share");
  return (
    <Shell brand={brand}>
      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-10 text-center">
        <span className="flex size-14 items-center justify-center rounded-pill bg-mist text-secondary">
          <Icon icon={expired ? Clock01Icon : Unlink04Icon} />
        </span>
        <h1 className="text-section-title text-primary">
          {expired ? t("publicPage.expiredTitle") : t("publicPage.deadTitle")}
        </h1>
        <p className="max-w-[420px] text-body text-secondary">
          {expired ? t("publicPage.expiredBody") : t("publicPage.deadBody")}
        </p>
      </main>
    </Shell>
  );
};

/**
 * What a person outside sees by a report's public link, signed out: the snapshot as it was the day the link was made.
 * Nothing on it is a link — the numbers lead nowhere outside the company.
 */
export const PublicReportPage: React.FC<{ report: ReportPublicDTO | null; unanswered?: boolean; brand: GuestBrand }> = ({
  report,
  unanswered = false,
  brand,
}) => {
  const t = useTranslations("share");
  const formatDate = useDateFormatter();
  if (unanswered) return <Shell brand={brand}><main className="flex flex-1 flex-col justify-center"><LinkLoadFailed /></main></Shell>;
  if (!report || report.state !== "LIVE" || !report.result) {
    return <DeadReportLink brand={brand} expired={report?.state === "EXPIRED"} />;
  }
  const result = report.result;
  const chart = buildChart(null, result, "window");
  const asOf = report.asOf ?? result.asOf ?? result.to ?? null;
  const until = report.expiresAt ? lastDayOfLink(report.expiresAt) : null;

  return (
    <Shell brand={brand}>
      <main className="mx-auto flex w-full max-w-[960px] flex-1 flex-col gap-6 px-5 pt-8 pb-10 sm:px-0 sm:pt-12">
        <header className="flex flex-col gap-2">
          <h1 className="text-page-title text-primary">{report.title}</h1>
          <div className="flex flex-col gap-1.5 text-hint text-tertiary sm:flex-row sm:gap-4">
            {asOf ? (
              <span className="flex items-center gap-1.5">
                <Icon icon={Calendar03Icon} size="sm" />
                {t("publicPage.asOf", { date: formatDate(asOf, { style: "medium" }) })}
              </span>
            ) : null}
            {until ? (
              <span className="flex items-center gap-1.5">
                <Icon icon={Clock01Icon} size="sm" />
                {t("publicPage.until", { date: formatDate(until, { style: "medium" }) })}
              </span>
            ) : null}
          </div>
        </header>
        <ReportChart chart={chart} size="window" />
        {chart.kind !== "TABLE" ? <ReportTable table={tableOf(result)} size="window" /> : null}
        <p className="flex items-center gap-1.5 text-hint text-tertiary">
          <Icon icon={InformationCircleIcon} size="sm" />
          {t("publicPage.smallGroups")}
        </p>
      </main>
    </Shell>
  );
};
