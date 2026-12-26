"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { GitBranchIcon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Tabs, TabsList, TabsTrigger } from "@/components/desact/tabs";
import PageTitle from "@/components/layout/PageTitle";
import { cn } from "@/lib/cn";

const TABS = [
  {
    id: "people",
    labelKey: "layout.people.title",
    href: "/organization/people",
    icon: UserGroupIcon,
  },
  { id: "chart", labelKey: "layout.chart.title", href: "/organization/chart", icon: GitBranchIcon },
] as const;

/**
 * Organization's frame: the title **Organization** with the page's actions on its right, and the People · Org chart
 * tabs under it. Without the right to see people it is the title alone (`tabs={false}`).
 */
export function OrganizationFrame({
  actions,
  tabs = true,
  bleed = false,
  children,
}: {
  /** The title row's right: People's Share · ⋯ · Add person. */
  actions?: React.ReactNode;
  tabs?: boolean;
  /**
   * The page runs in the app frame's `full` mode and its content reaches every edge (the org chart's canvas): the title
   * and the tabs keep the page margin themselves.
   */
  bleed?: boolean;
  children: React.ReactNode;
}) {
  const t = useTranslations("organization");
  const pathname = usePathname();
  const active = TABS.find((tab) => pathname === tab.href)?.id ?? TABS[0].id;

  return (
    <div className={cn("flex min-h-0 flex-col", bleed ? "h-full" : "h-(--page-fill-height)")}>
      <div
        className={cn(
          "flex flex-none flex-col",
          bleed && "px-(--page-padding-narrow) pt-(--page-padding-y) xl:px-(--page-padding)",
        )}
      >
        <section className="flex flex-none flex-wrap items-center gap-3">
          <PageTitle>{t("layout.title")}</PageTitle>
          <span className="flex-1" />
          {actions ? <div className="flex flex-none items-center gap-3">{actions}</div> : null}
        </section>

        {tabs ? (
          <Tabs value={active} className="mt-3.5 w-full flex-none">
            <TabsList>
              {TABS.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  asChild
                  className="flex items-center gap-2"
                >
                  <Link href={tab.href} className="no-underline">
                    <Icon icon={tab.icon} size="sm" />
                    {t(tab.labelKey)}
                  </Link>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        ) : null}
      </div>

      <section className="flex min-h-0 flex-1 flex-col">{children}</section>
    </div>
  );
}
