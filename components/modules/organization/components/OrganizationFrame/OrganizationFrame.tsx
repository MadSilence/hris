"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { GitBranchIcon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Tabs, TabsList, TabsTrigger } from "@/components/desact/tabs";
import PageTitle from "@/components/layout/PageTitle";

const TABS = [
  { id: "people", labelKey: "layout.people.title", href: "/organization/people", icon: UserGroupIcon },
  { id: "chart", labelKey: "layout.chart.title", href: "/organization/chart", icon: GitBranchIcon },
] as const;

/**
 * Organization's frame (the People package of 2026-12-01, P3–P5, H01, H23): the title **Organization**, no description
 * — both tabs share it — with the page's actions on its right; the pill tabs People · Org chart **14** under the title
 * row. The page's own content follows; without the right to see people it is the title alone (`tabs={false}`).
 */
export function OrganizationFrame({
  actions,
  tabs = true,
  children,
}: {
  /** The title row's right: People's Share · ⋯ · Add person. */
  actions?: React.ReactNode;
  tabs?: boolean;
  children: React.ReactNode;
}) {
  const t = useTranslations("organization");
  const pathname = usePathname();
  const active = TABS.find((tab) => pathname === tab.href)?.id ?? TABS[0].id;

  return (
    <div className="flex h-(--page-fill-height) min-h-0 flex-col">
      <section className="flex flex-none items-center gap-3">
        <PageTitle>{t("layout.title")}</PageTitle>
        <span className="flex-1" />
        {actions ? <div className="flex flex-none items-center gap-3">{actions}</div> : null}
      </section>

      {tabs ? (
        <Tabs value={active} className="mt-3.5 w-full flex-none">
          <TabsList>
            {TABS.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id} asChild className="flex items-center gap-2">
                <Link href={tab.href} className="no-underline">
                  <Icon icon={tab.icon} size="sm" />
                  {t(tab.labelKey)}
                </Link>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      ) : null}

      <section className="flex min-h-0 flex-1 flex-col">{children}</section>
    </div>
  );
}
