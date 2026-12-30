"use client";

import { errorCodes } from "@/lib/errors/codes";
import React, { ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import Sidebar, { NavItem } from "@/components/layout/Sidebar/Sidebar";
import {
  AiMagicIcon,
  Calendar03Icon,
  CheckListIcon,
  Clock01Icon,
  Money03Icon,
  Analytics01Icon,
  FlashIcon,
  Home01Icon,
  InboxIcon,
  Megaphone01Icon,
  Settings01Icon,
  StarIcon,
  Task01Icon,
  File01Icon,
  UserGroupIcon,
  WorkflowSquare03Icon,
} from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { canAccess, isSystemOwner, ResourceCode, type AccessAction } from "@/models/access";
import { canSeeSettingsItem, settingsGroups } from "@/components/modules/settings/config/settings.config";
import { Toaster } from "@/components/desact/sonner";
import { showError } from "@/lib/errors/errorToast";
import CurrentUserProvider, { useCurrentUser, } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { ImpersonationBanner } from "@/components/modules/auth/impersonation/components/ImpersonationBanner";
import { OwnerEmailBanner } from "@/components/modules/auth/ownerEmail";
import { DemoCard } from "@/components/modules/demo";
import ImpersonationProvider, {
  useImpersonationContext,
} from "@/components/providers/ImpersonationProvider/ImpersonationProvider";
import { useSignOut } from "@/components/modules/auth/hooks/useSignOut";
import { useStopImpersonation } from "@/components/modules/auth/impersonation/hooks/useStopImpersonation";
import CompanyDataProvider, { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { useUnreadNotificationsCount } from "@/components/modules/notifications/hooks/useUnreadNotificationsCount";
import { ForbiddenError } from "@/components/clients/exceptions";
import UserSettingsProvider from "@/components/providers/UserSettingsProvider";
import { useUserSettings } from "@/components/modules/firstRun/hooks";
import { QuickSearchDialog, useQuickSearchShortcut, type SearchPage } from "@/components/modules/search";
import { StepUpDialog } from "@/components/modules/mfa/stepUp";
import { LeaveRequestHost } from "@/components/modules/timeOff/LeaveRequestHost";
import { FirstTimeOffToast } from "@/components/modules/home";
import { noteHintUsed } from "@/components/modules/hints";
import { HintHost } from "@/components/modules/hints/host";
import { AppFrameProvider, useAppFrameMode } from "@/components/layout/AppFrame";
import { BesideDialogs, useTopDialog } from "@/components/desact/beside-dialogs";
import { cn } from "@/lib/cn";
import { PhoneBar } from "@/components/layout/PhoneBar";
import { NavigationTrail } from "@/components/layout/BackLink";
import { displayName } from "@/models/user/personName";
import { AiEdgeTab, AiPanel, AssistantProvider, useAssistant, useAssistantShown } from "@/components/modules/assistant";

const AI_PANEL_WIDTH = "var(--ai-panel-width)";

const LayoutContent = ({ children }: { children: ReactNode }) => {
  const t = useTranslations("navigation");
  const [collapsed, setCollapsed] = useState(false);
  const { access } = useAccess();
  // A canvas page (the automation editor) folds the sidebar; hovering opens it over the page. A manual unfold is not remembered.
  const frameMode = useAppFrameMode();
  const canvas = frameMode === "canvas";
  // A canvas or a full page draws its own edges: no page padding, and the page itself decides what scrolls.
  const bleed = frameMode !== "page";
  const [canvasUnfolded, setCanvasUnfolded] = useState(false);
  useEffect(() => {
    if (!canvas) setCanvasUnfolded(false);
  }, [canvas]);

  const { user } = useCurrentUser();
  const { company } = useCompanyData();
  const { data: unreadCount } = useUnreadNotificationsCount();
  const { isImpersonating } = useImpersonationContext();
  const stopImpersonation = useStopImpersonation();
  const userSettings = useUserSettings();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const openSearch = useCallback(() => {
    noteHintUsed("search");
    setMenuOpen(false);
    setIsSearchOpen(true);
  }, []);
  useQuickSearchShortcut(openSearch);

  const handleSignOut = useSignOut();

  // noddo beside the page: not on the Chat screen, which is all AI, and not on the editor's canvas, which has its own.
  const assistant = useAssistant();
  const assistantShown = useAssistantShown();
  const withAssistant = assistantShown && !canvas && !assistant.onChatScreen;
  const panelOpen = withAssistant && assistant.open;
  const dialogOpen = useTopDialog() !== null;
  const aiInUse = panelOpen || assistant.onChatScreen;
  useEffect(() => {
    if (aiInUse) noteHintUsed("noddo-ai");
  }, [aiInUse]);

  // Non-GET calls through InternalApiClient announce a refusal this way (a failed read belongs to its own region).
  // Server actions have no window; mutations reach the same cards through showActionError.
  useEffect(() => {
    const handleForbidden = (e: Event) => {
      const detail: unknown = (e as CustomEvent).detail;
      const refusal = detail instanceof ForbiddenError ? detail : undefined;
      // A refusal with a code of its own keeps it; a bare 403 reads as the generic E00403.
      showError(new ForbiddenError(refusal?.message, {
        code: refusal?.code ?? errorCodes.common.ACCESS_DENIED,
        status: 403,
        params: refusal?.params,
        requestId: refusal?.requestId,
      }));
    };

    window.addEventListener("hris:forbidden", handleForbidden);
    return () => window.removeEventListener("hris:forbidden", handleForbidden);
  }, []);

  const seesSettings = settingsGroups.some((group) => group.items.some((item) => canSeeSettingsItem(access, item)));

  // Home and Chat on top, then *Personal* and *Company*. Each item keeps its own gate; a group whose items are all
  // hidden loses its label too.
  const allTopItems: (NavItem & { resources?: ResourceCode[]; widerThanSelf?: boolean; action?: AccessAction })[] = [
    { label: t("menu.home"), href: "/dashboard", icon: Home01Icon },
    // The full-page AI, always in the accent; gone where there is no assistant for this person.
    ...(assistantShown ? [{ label: t("menu.chat"), href: "/chat", icon: AiMagicIcon, accent: true }] : []),
    { label: t("menu.inbox"), href: "/inbox", icon: InboxIcon, badge: unreadCount ?? 0, group: "personal" },
    // Where tasks assigned to me land, a joiner's included once they register. Everyone has one.
    { label: t("menu.tasks"), href: "/tasks", icon: CheckListIcon, group: "personal" },
    { label: t("menu.organization"), href: "/organization/people", icon: UserGroupIcon, resources: ["PEOPLE.PROFILE"], group: "company" },
    {
      label: t("menu.calendar"),
      href: "/calendar",
      icon: Calendar03Icon,
      resources: ["PEOPLE.CALENDAR"],
      // Offered only when the scope reaches past oneself: a self-only grant builds a one-row board, and `canAccess`
      // without a scope passes on any grant.
      widerThanSelf: true,
      group: "company",
    },
    // The company's attendance, for those who manage it (MANAGE). Everybody logs their own time on
    // their profile; the overview is not theirs to see.
    { label: t("menu.attendance"), href: "/attendance", icon: Clock01Icon, resources: ["PEOPLE.ATTENDANCE"], action: "MANAGE", group: "company" },
    // The company hub: everybody reads it; what each person sees is each item's audience.
    { label: t("menu.hub"), href: "/hub", icon: Megaphone01Icon, group: "company" },
    // Everyone's documents only for those whose view of people's documents reaches past
    // themselves; an employee's own are on their profile.
    { label: t("menu.documents"), href: "/documents", icon: File01Icon, resources: ["PEOPLE.DOCUMENTS"], widerThanSelf: true, group: "company" },
    { label: t("menu.forms"), href: "/forms", icon: Task01Icon, resources: ["FORMS.FORM"], group: "company" },
    { label: t("menu.processes"), href: "/processes", icon: WorkflowSquare03Icon, resources: ["PEOPLE.LIFECYCLE_PROCESSES"], group: "company" },
    // Everyone's pay: the salary right, reaching past oneself — one's own salary is on one's profile.
    { label: t("menu.salary"), href: "/salary", icon: Money03Icon, resources: ["PEOPLE.SALARY"], widerThanSelf: true, group: "company" },
    // Performance reviews: everybody's — anybody may have a review to write or to read.
    // Overview sends somebody who does not run cycles on to My Reviews.
    { label: t("menu.reviews"), href: "/reviews", icon: StarIcon, group: "company" },
    { label: t("menu.reports"), href: "/reports", icon: Analytics01Icon, resources: ["REPORTS.REPORT"], group: "company" },
    // Viewers see the list without actions.
    { label: t("menu.automations"), href: "/automations", icon: FlashIcon, resources: ["SETTINGS.AUTOMATIONS"], group: "company" },
  ];

  const allBottomItems: (NavItem & { resources?: ResourceCode[] })[] = seesSettings
    ? [{ label: t("menu.settings"), href: "/settings", icon: Settings01Icon }]
    : [];

  const filterItem = (item: NavItem & { resources?: ResourceCode[]; widerThanSelf?: boolean; action?: AccessAction }) => {
    if (!item.resources || item.resources.length === 0) return true;

    return item.resources.some((resource) => {
      if (!canAccess({ access, resource, action: item.action ?? "VIEW" })) return false;
      if (!item.widerThanSelf || isSystemOwner(access)) return true;
      const scopes = access?.permissions?.[resource]?.VIEW ?? [];
      return scopes.some((scope) => scope !== "SELF");
    });
  };

  // A company with Attendance off has no Attendance page to offer.
  const attendanceOff = userSettings.data?.attendanceOn === false;
  const top = allTopItems.filter((item) => filterItem(item) && !(attendanceOff && item.href === "/attendance"));
  const bottom = allBottomItems.filter(filterItem);
  // The window's "Go to" list starts from what the sidebar already offers this reader.
  const appPages: SearchPage[] = top.map((item) => ({ label: item.label, href: item.href, icon: item.icon }));

  const profile = useMemo(() => {
    const fullName = user
      ? displayName(user)
      : "";
    return {
      id: user?.id ?? "",
      name: fullName,
      email: user?.email || undefined,
      avatarUrl: user?.avatarUrl ?? null,
    };
  }, [user]);

  return (
    // The shell is exactly the window: a banner on top, then the sidebar + main row filling
    // the rest. Only `main` scrolls, and only when its page is taller — a banner never makes the window scroll.
    <div className="flex h-dvh flex-col overflow-hidden bg-page">
      <ImpersonationBanner/>
      <OwnerEmailBanner/>
      <PhoneBar
        sections={[...allTopItems, { label: t("menu.settings"), href: "/settings" }]}
        profileId={profile.id}
        companyName={company?.name ?? ""}
        unread={unreadCount ?? 0}
        onMenu={() => setMenuOpen(true)}
      />
      <div className="relative grid min-h-0 flex-1 grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[minmax(0,1fr)]">
      <Sidebar
        collapsed={canvas ? !canvasUnfolded : collapsed}
        onToggle={() => (canvas ? setCanvasUnfolded((current) => !current) : setCollapsed((current) => !current))}
        // Folded anywhere, hovering opens the full sidebar over the page — there is no
        // expand button in the folded column; the open sidebar's own button unfolds it.
        peekOnHover={canvas ? !canvasUnfolded : collapsed}
        menuOpen={menuOpen}
        onMenuOpenChange={setMenuOpen}
        topItems={top}
        groupLabels={{ personal: t("menu.personal"), company: t("menu.company") }}
        footer={<DemoCard />}
        bottomItems={bottom}
        profile={profile}
        company={company}
        onSearch={openSearch}
        onSignOut={handleSignOut}
        showTimeOff={canAccess({ access, resource: "PEOPLE.TIME_OFF", action: "VIEW" })}
        // Only for a person whose hours are counted: otherwise the tab has nothing of theirs to show.
        showAttendance={canAccess({ access, resource: "PEOPLE.ATTENDANCE", action: "VIEW" }) && userSettings.data?.attendanceTracked !== false}
        onBackToMyAccount={isImpersonating ? () => stopImpersonation.mutate() : undefined}
      />

        {/* `main` is a size container: a page filling the area under the banners measures it in `cqh`
            (`h-(--page-fill-height)`), never in `dvh`/`svh`, which count the banner too. */}
        <main
          className={cn(
            "min-h-0 min-w-0 [container-type:size]",
            bleed ? "overflow-hidden" : "overflow-auto",
          )}
        >
          {/* Page margins; none on a canvas page. One element either way, so switching the mode never remounts the page.
              It is the `page` container: a page adapts to the width left inside the margins (`@max-[1000px]/page:`),
              which a narrow window and the open AI panel change alike. */}
          <div
            className={cn(
              "@container/page",
              bleed ? "h-full" : "px-(--page-padding-narrow) py-(--page-padding-y) xl:px-(--page-padding)",
            )}
          >
            {children}
          </div>
        </main>

        {/* The panel pushes the page rather than covering it; closed, the column is the tab alone. */}
        {withAssistant && (
          <BesideDialogs
            width={panelOpen ? AI_PANEL_WIDTH : null}
            className={cn(
              "pointer-events-auto relative min-h-0 transition-[width] duration-(--duration-dialog) ease-(--ease-standard) motion-reduce:transition-none",
              panelOpen ? "w-(--ai-panel-width)" : "w-0",
              // Over the dim of a centred dialog; under everything else that opens over the page.
              dialogOpen && "z-[60]",
            )}
          >
            <AiEdgeTab className="absolute top-1/2 right-full z-20 -translate-y-1/2" />
            <div className="h-full overflow-hidden">
              <div className="h-full w-(--ai-panel-width)" inert={!panelOpen}>
                <AiPanel />
              </div>
            </div>
          </BesideDialogs>
        )}
      </div>

      <QuickSearchDialog open={isSearchOpen} onOpenChange={setIsSearchOpen} appPages={appPages}/>

      {/* "Confirm it is you" — one dialog for every sensitive operation. */}
      <StepUpDialog/>

      {/* A time off request opened over whatever page carries `?leaveRequest=` */}
      <LeaveRequestHost/>

      <FirstTimeOffToast/>

      <HintHost/>

      {/* The trail every back link returns along; `useSearchParams` needs its own Suspense boundary. */}
      <React.Suspense fallback={null}>
        <NavigationTrail/>
      </React.Suspense>

      {/* Toasts sit at the content's bottom-left, never over the sidebar. */}
      <Toaster
        offset={{
          left: `calc(var(${(canvas ? !canvasUnfolded : collapsed) ? "--sidebar-collapsed" : "--sidebar-width"}) + 24px)`,
          bottom: 24,
        }}
        mobileOffset={{ left: 16, bottom: 16 }}
      />
    </div>
  );
};

/**
 * Everything the signed-in app draws around a page. Split out so the route's layout can be a server component: its
 * gate (company set up, welcome seen) must be answered before anything renders, or the reader sees a flash first.
 */
export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <CurrentUserProvider>
      <CompanyDataProvider>
        <ImpersonationProvider>
          <UserSettingsProvider>
            <AppFrameProvider>
              <AssistantProvider>
                <LayoutContent>{children}</LayoutContent>
              </AssistantProvider>
            </AppFrameProvider>
          </UserSettingsProvider>
        </ImpersonationProvider>
      </CompanyDataProvider>
    </CurrentUserProvider>
  );
}
