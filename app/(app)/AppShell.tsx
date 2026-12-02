"use client";

import React, { ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import Sidebar, { NavItem } from "@/components/layout/Sidebar/Sidebar";
import {
  AiMagicIcon,
  Calendar03Icon,
  CheckListIcon,
  Clock01Icon,
  Money03Icon,
  FlashIcon,
  Home01Icon,
  InboxIcon,
  Megaphone01Icon,
  Settings01Icon,
  StarIcon,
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
import { DemoBanner } from "@/components/modules/demo";
import ImpersonationProvider, {
  useImpersonationContext,
} from "@/components/providers/ImpersonationProvider/ImpersonationProvider";
import { useSignOut } from "@/components/modules/auth/hooks/useSignOut";
import { ChangePasswordModal } from "@/components/modules/auth/components/ChangePasswordModal";
import CompanyDataProvider, { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { useUnreadNotificationsCount } from "@/components/modules/notifications/hooks/useUnreadNotificationsCount";
import { ForbiddenError } from "@/components/clients/exceptions";
import UserSettingsProvider from "@/components/providers/UserSettingsProvider";
import { useWelcome } from "@/components/modules/firstRun/hooks";
import { QuickSearchDialog, useQuickSearchShortcut, type SearchPage } from "@/components/modules/search";
import { StepUpDialog } from "@/components/modules/mfa/stepUp";
import { LeaveRequestHost } from "@/components/modules/timeOff/LeaveRequestHost";
import { AppFrameProvider, useAppFrameMode } from "@/components/layout/AppFrame";
import { cn } from "@/lib/cn";
import { NavigationTrail } from "@/components/layout/BackLink";

const LayoutContent = ({ children }: { children: ReactNode }) => {
  const t = useTranslations("navigation");
  const [collapsed, setCollapsed] = useState(false);
  const { access } = useAccess();
  // A canvas page (the automation editor) folds the sidebar to 64 px; hovering opens it over the page. A manual
  // unfold there lasts while the page is open and is not remembered (AppFrame).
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
  const { data: welcome } = useWelcome();
  const { isImpersonating } = useImpersonationContext();
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  useQuickSearchShortcut(openSearch);

  const handleSignOut = useSignOut();

  // Non-GET calls through InternalApiClient still announce a refusal this way (reads do not — a
  // failed read belongs to the region that did not load); only the client can dispatch it
  // can — a server action runs on the server and has no window. Mutations reach the same cards
  // through showActionError instead.
  useEffect(() => {
    const handleForbidden = (e: Event) => {
      const detail: unknown = (e as CustomEvent).detail;
      const refusal = detail instanceof ForbiddenError ? detail : undefined;
      // A refusal with a code of its own keeps it; a bare 403 reads as the generic E00403.
      showError(new ForbiddenError(refusal?.message, {
        code: refusal?.code ?? "E00403",
        status: 403,
        params: refusal?.params,
        requestId: refusal?.requestId,
      }));
    };

    window.addEventListener("hris:forbidden", handleForbidden);
    return () => window.removeEventListener("hris:forbidden", handleForbidden);
  }, []);

  // Settings hub is visible when the hub would offer the user at least one item.
  const seesSettings = settingsGroups.some((group) => group.items.some((item) => canSeeSettingsItem(access, item)));

  // The order and the two groups of the sidebar spec (D1, 2026-11-30): Home and Chat on top, then *Personal* — what is
  // about me — and *Company*. Each item keeps its own gate; a group whose items are all hidden loses its label too.
  // Reports joins *Company* when its screens exist (the designers' brief is still out) — an item must lead somewhere.
  const allTopItems: (NavItem & { resources?: ResourceCode[]; widerThanSelf?: boolean; action?: AccessAction })[] = [
    { label: t("menu.home"), href: "/dashboard", icon: Home01Icon },
    // The general AI chat is not drawn yet: the item opens the coming-soon page, always in the accent (D3).
    { label: t("menu.chat"), href: "/chat", icon: AiMagicIcon, accent: true },
    { label: t("menu.inbox"), href: "/inbox", icon: InboxIcon, badge: unreadCount ?? 0, group: "personal" },
    // Where tasks assigned to me land, a preboarding's included once the person registers
    // (LIFECYCLE_PROCESSES.md § 5.3). Everyone has one.
    { label: t("menu.tasks"), href: "/tasks", icon: CheckListIcon, group: "personal" },
    { label: t("menu.organization"), href: "/organization/people", icon: UserGroupIcon, resources: ["PEOPLE.PROFILE"], group: "company" },
    {
      label: t("menu.calendar"),
      href: "/calendar",
      icon: Calendar03Icon,
      resources: ["PEOPLE.CALENDAR"],
      // A grant that reaches nobody but yourself builds a board with one row; the item is offered
      // only when the scope reaches further. `canAccess` without a scope passed on any grant at all.
      widerThanSelf: true,
      group: "company",
    },
    // The company's attendance, for those who manage it (MANAGE). Everybody logs their own time on
    // their profile; the overview is not theirs to see.
    { label: t("menu.attendance"), href: "/attendance", icon: Clock01Icon, resources: ["PEOPLE.ATTENDANCE"], action: "MANAGE", group: "company" },
    // Everyone's pay (salary-page, SA6): the salary right, reaching past oneself — one's own salary is on one's profile.
    { label: t("menu.salary"), href: "/salary", icon: Money03Icon, resources: ["PEOPLE.SALARY"], widerThanSelf: true, group: "company" },
    // The company hub (COMPANY_HUB_DESIGN.md): everybody reads it; what each person sees is each item's audience.
    { label: t("menu.hub"), href: "/hub", icon: Megaphone01Icon, group: "company" },
    // Everyone's documents (documents-section, Q-41): only for those whose view of people's documents reaches past
    // themselves; an employee's own are on their profile.
    { label: t("menu.documents"), href: "/documents", icon: File01Icon, resources: ["PEOPLE.DOCUMENTS"], widerThanSelf: true, group: "company" },
    { label: t("menu.processes"), href: "/processes", icon: WorkflowSquare03Icon, resources: ["PEOPLE.LIFECYCLE_PROCESSES"], group: "company" },
    // Performance reviews (REVIEWS_DESIGN.md § 12.1): everybody's — anybody may have a review to write or to read.
    // Overview sends somebody who does not run cycles on to My Reviews.
    { label: t("menu.reviews"), href: "/reviews", icon: StarIcon, group: "company" },
    // Automations left Settings for the main navigation (AUTOMATIONS_REDESIGN_PLAN batch 8); the right keeps its
    // code (K11). Viewers see the list without actions.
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

  const top = allTopItems.filter(filterItem);
  const bottom = allBottomItems.filter(filterItem);
  // The window's "Go to" list starts from what the sidebar already offers this reader.
  const appPages: SearchPage[] = top.map((item) => ({ label: item.label, href: item.href }));

  const profile = useMemo(() => {
    const fullName = user
      ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
      : "";
    return {
      id: user?.id ?? "",
      name: fullName,
      email: user?.email || undefined,
      avatarUrl: user?.avatarUrl ?? null,
    };
  }, [user]);

  return (
    // The shell is exactly the window (the designers' fix RC9): a banner on top, then the sidebar + main row filling
    // the rest. Only `main` scrolls, and only when its page is taller — a banner never makes the window scroll.
    <div className="flex h-dvh flex-col overflow-hidden bg-page">
      <ImpersonationBanner/>
      <OwnerEmailBanner/>
      <DemoBanner/>
      <div className="relative grid min-h-0 flex-1 grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)]">
      <Sidebar
        collapsed={canvas ? !canvasUnfolded : collapsed}
        onToggle={() => (canvas ? setCanvasUnfolded((current) => !current) : setCollapsed((current) => !current))}
        // Folded anywhere, hovering opens the full sidebar over the page (the designers' fix S1, J4) — there is no
        // expand button in the folded column; the open sidebar's own button unfolds it.
        peekOnHover={canvas ? !canvasUnfolded : collapsed}
        topItems={top}
        groupLabels={{ personal: t("menu.personal"), company: t("menu.company") }}
        bottomItems={bottom}
        profile={profile}
        company={company}
        onSearch={openSearch}
        onSignOut={handleSignOut}
        // An impersonated session's password is the subject's, and not the actor's to change.
        onChangePassword={isImpersonating ? undefined : () => setIsChangePasswordOpen(true)}
        // Skipping the welcome is an answer and never asks again — but a blank field of their own stays
        // blank, and this is the offer to come back to it (`/profile/finish`) rather than a second interruption.
        showFinishProfile={Boolean(welcome?.outstanding) && !isImpersonating}
      />

        {/* `main` is a size container: a page that fills the area under the banners measures it in `cqh`
            (`h-(--page-fill-height)`, `styles/globals.css`), never in `dvh`/`svh`, which counts the banner too and made the page scroll by its
            height (RC9). */}
        <main
          className={cn(
            "min-h-0 min-w-0 [container-type:size]",
            bleed ? "overflow-hidden" : "overflow-auto",
          )}
        >
          {/* Page margins (PM1, `DESIGN_SYSTEM.md` § 7): 48 left and right, 32 below a 1280 px viewport; 32 top and
              bottom at every width, so a title starts 32 from the top; none on a canvas page. One element either way,
              so switching the mode never remounts the page. */}
          <div
            className={
              bleed
                ? "h-full"
                : "px-(--page-padding-narrow) py-(--page-padding-y) xl:px-(--page-padding)"
            }
          >
            {children}
          </div>
        </main>
      </div>

      <QuickSearchDialog open={isSearchOpen} onOpenChange={setIsSearchOpen} appPages={appPages}/>

      <ChangePasswordModal
        open={isChangePasswordOpen}
        onCloseAction={() => setIsChangePasswordOpen(false)}
      />

      {/* "Confirm it is you" — one dialog for every sensitive operation (MFA_DESIGN.md § 3.5). */}
      <StepUpDialog/>

      {/* A time off request opened over whatever page carries `?leaveRequest=` (AQ-12 b). */}
      <LeaveRequestHost/>

      {/* The trail every back link returns along (QA43); `useSearchParams` needs its own Suspense boundary. */}
      <React.Suspense fallback={null}>
        <NavigationTrail/>
      </React.Suspense>

      {/* Toasts sit at the content's bottom-left, 32 in from its edge — never over the sidebar (T09, DT17). The
          sidebar's width follows its fold; on a phone (sonner's own breakpoint) the sidebar is gone. */}
      <Toaster
        offset={{
          left: `calc(var(${(canvas ? !canvasUnfolded : collapsed) ? "--sidebar-collapsed" : "--sidebar-width"}) + 32px)`,
          bottom: 32,
        }}
        mobileOffset={{ left: 16, bottom: 16 }}
      />
    </div>
  );
};

/**
 * Everything the signed-in app draws around a page: the sidebar, the providers, the toaster.
 *
 * <p>Split out of the route's own layout so that layout can be a <b>server</b> component. The gate it
 * now carries — is this company set up, has this person seen the welcome — has to be answered before
 * anything renders, or the reader gets a flash of the product they are about to be redirected out of.
 * A client-side check cannot do that; it can only undo it.
 */
export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <CurrentUserProvider>
      <CompanyDataProvider>
        <ImpersonationProvider>
          <UserSettingsProvider>
            <AppFrameProvider>
              <LayoutContent>{children}</LayoutContent>
            </AppFrameProvider>
          </UserSettingsProvider>
        </ImpersonationProvider>
      </CompanyDataProvider>
    </CurrentUserProvider>
  );
}
