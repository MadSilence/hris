"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { PermissionGate, useCanAccess } from "@/components/auth";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorPage } from "@/components/feedback/ErrorPage";
import type { AccessCheck } from "@/models/access";
import { Tabs, TabsList, TabsTrigger } from "@/components/desact/tabs";
import { HubPage, HubTitle } from "../shared";
import BackLink from "@/components/layout/BackLink";

/** Which right a Manage hub screen needs: either writing right, one of them, or running the hub. */
export type HubManageRight = "author" | "news" | "handbook" | "manage";

const RIGHT_CHECKS: Record<HubManageRight, AccessCheck[]> = {
  author: [
    { resource: "HUB.NEWS", action: "EDIT" },
    { resource: "HUB.HANDBOOK", action: "EDIT" },
  ],
  news: [{ resource: "HUB.NEWS", action: "EDIT" }],
  handbook: [{ resource: "HUB.HANDBOOK", action: "EDIT" }],
  manage: [
    { resource: "HUB.NEWS", action: "MANAGE" },
    { resource: "HUB.HANDBOOK", action: "MANAGE" },
  ],
};

/**
 * Manage hub's gate. UX only — the backend decides. While access is checked it shows the frame's own skeleton, never
 * words.
 */
export const HubManageGate: React.FC<{ children: React.ReactNode; right?: HubManageRight }> = ({ children, right = "author" }) => (
  <PermissionGate anyOf={RIGHT_CHECKS[right]} fallback={<HubPrivatePage />} loadingFallback={<ManageFrameSkeleton />}>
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

/** The frame of every Manage hub tab: the back link, the title with the tab's buttons, the tabs — each tab only with its right. */
export const ManageFrame: React.FC<{
  actions?: React.ReactNode;
  /** A quiet line at the end of the tabs' row. */
  tabsAside?: React.ReactNode;
  children: React.ReactNode;
}> = ({ actions, tabsAside, children }) => {
  const t = useTranslations("hub");
  const pathname = usePathname();
  const managesNews = useCanAccess("HUB.NEWS", "MANAGE");
  const canManage = useCanAccess("HUB.HANDBOOK", "MANAGE") || managesNews;
  const canNews = useCanAccess("HUB.NEWS", "EDIT");
  const canHandbook = useCanAccess("HUB.HANDBOOK", "EDIT");
  const tabs = TABS.filter(
    (tab) => (tab.id !== "settings" || canManage) && (tab.id !== "posts" || canNews) && (tab.id !== "pages" || canHandbook),
  );
  const label = (id: (typeof TABS)[number]["id"]) =>
    id === "overview" ? t("manage.tabs.overview") : id === "posts" ? t("manage.tabs.posts") : id === "pages" ? t("manage.tabs.pages") : t("manage.tabs.settings");

  return (
    <HubPage>
      <BackLink parent={{ href: "/hub", label: t("home.title") }} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <HubTitle>{t("manage.title")}</HubTitle>
        <span className="ml-auto flex items-center gap-2">{actions}</span>
      </div>
      {/* Each tab is the link to its page; the picked one is the page open now. */}
      <div className="mt-7 flex items-center gap-4">
      <Tabs value={tabs.find((tab) => pathname === tab.href)?.id ?? ""}>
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
      {tabsAside ? <span className="ml-auto">{tabsAside}</span> : null}
      </div>
      <div className="mt-8 flex flex-1 flex-col">{children}</div>
    </HubPage>
  );
};
