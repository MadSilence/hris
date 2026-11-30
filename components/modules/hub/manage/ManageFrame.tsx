"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { PermissionGate, useCanAccess } from "@/components/auth";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorPage } from "@/components/feedback/ErrorPage";
import type { AccessAction } from "@/models/access";
import { Tabs, TabsList, TabsTrigger } from "@/components/desact/tabs";
import { HubPage, HubTitle } from "../shared";
import BackLink from "@/components/layout/BackLink";

/**
 * Manage hub's gate (`HUB.CONTENT`, EDIT; Settings MANAGE). UX only — Java's `AccessEngine` decides — and its refusal
 * is the spec's: "This page is private" with the way back to the hub. While the access is checked it shows the
 * frame's own skeleton, never words (FIXES U3).
 */
export const HubManageGate: React.FC<{ children: React.ReactNode; action?: AccessAction }> = ({ children, action = "EDIT" }) => (
  <PermissionGate resource="HUB.CONTENT" action={action} fallback={<HubPrivatePage />} loadingFallback={<ManageFrameSkeleton />}>
    {children}
  </PermissionGate>
);

/** The frame in skeleton: the back link, the title, the tabs and a block. */
const ManageFrameSkeleton: React.FC = () => (
  <HubPage>
    <div aria-busy="true" className="flex flex-col">
      <Skeleton className="h-5 w-28" />
      <Skeleton className="mt-3 h-10 w-64" />
      <Skeleton className="mt-7 h-9 w-80 rounded-pill" />
      <Skeleton className="mt-8 h-64 w-full rounded-panel" />
    </div>
  </HubPage>
);

const HubPrivatePage: React.FC = () => {
  const t = useTranslations("hub");
  return (
    <ErrorPage
      scene="policies"
      title={t("errors.privateTitle")}
      line={t("errors.privateLine")}
      actions={
        <Button asChild>
          <Link href="/hub" className="no-underline">
            {t("errors.goToHub")}
          </Link>
        </Button>
      }
    />
  );
};

const TABS = [
  { id: "overview", href: "/hub/manage" },
  { id: "posts", href: "/hub/manage/posts" },
  { id: "pages", href: "/hub/manage/pages" },
  { id: "settings", href: "/hub/manage/settings" },
] as const;

/**
 * The frame of every Manage hub tab (CM01–CM04): the back link, "Manage hub" with the buttons that follow the tab,
 * and the tabs as the segmented track (QA42). Settings is offered only with `HUB.CONTENT` MANAGE.
 */
export const ManageFrame: React.FC<{ actions?: React.ReactNode; children: React.ReactNode }> = ({ actions, children }) => {
  const t = useTranslations("hub");
  const pathname = usePathname();
  const canManage = useCanAccess("HUB.CONTENT", "MANAGE");
  const tabs = TABS.filter((tab) => tab.id !== "settings" || canManage);
  const label = (id: (typeof TABS)[number]["id"]) =>
    id === "overview" ? t("manage.tabs.overview") : id === "posts" ? t("manage.tabs.posts") : id === "pages" ? t("manage.tabs.pages") : t("manage.tabs.settings");

  return (
    <HubPage>
      <BackLink parent={{ href: "/hub", label: t("home.title") }} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <HubTitle>{t("manage.title")}</HubTitle>
        <span className="ml-auto flex items-center gap-2">{actions}</span>
      </div>
      {/* QA42: the segmented track, as every tab row (T1) — it was the product's last underline row. Each tab is the
          link to its page; the picked one is the page open now. */}
      <Tabs value={tabs.find((tab) => pathname === tab.href)?.id ?? ""} className="mt-7">
        <TabsList aria-label={t("manage.title")}>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} asChild>
              <Link href={tab.href} aria-current={pathname === tab.href ? "page" : undefined} className="no-underline">
                {label(tab.id)}
              </Link>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <div className="mt-8 flex flex-1 flex-col">{children}</div>
    </HubPage>
  );
};
