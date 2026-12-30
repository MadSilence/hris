"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import React, { useEffect, useRef, useState, type FC } from "react";
import { usePathname } from "next/navigation";
import { Search01Icon } from "@hugeicons/core-free-icons";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/desact/dropdown-menu";
import { Skeleton } from "@/components/desact/skeleton";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import {
  Sidebar,
  SidebarClose,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/desact/sidebar";
import { useIsMobile } from "@/components/desact/use-mobile";
import { AccountMenuItems } from "./AccountMenuItems";
import { useActiveSection } from "./useActiveSection";
import { Company } from "@/models/company";
import { initialsOf } from "@/models/user/personName";
import { useHint } from "@/components/modules/hints";

export type NavGroup = "personal" | "company";

export type NavItem = {
  label: string;
  href: string;
  icon: IconSvgElement;
  badge?: number;
  /** The item's group; none for Home and Chat on top. */
  group?: NavGroup;
  /** Label and icon always in `--accent-text` — Chat. This is not the selected state, which still adds its fill. */
  accent?: boolean;
};

const GROUP_ORDER: NavGroup[] = ["personal", "company"];

export type SidebarProfile = {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string | null;
};

type SidebarProps = {
  collapsed?: boolean;
  onToggle?: () => void;
  topItems: NavItem[];
  /** The groups' labels, "Personal" and "Company". A label whose items are all hidden is not drawn. */
  groupLabels?: Record<NavGroup, string>;
  /** Above the bottom items: what the company as a whole has to say, a demo's card. */
  footer?: React.ReactNode;
  bottomItems: NavItem[];
  profile: SidebarProfile;
  company?: Company;
  /** Opens the quick-search window — the search row, and ⌘K / Ctrl+K anywhere. */
  onSearch: () => void;
  /** Ends the session on this browser. */
  onSignOut: () => void;
  /** The profile's Time off tab, offered when the person may see their own time off. */
  showTimeOff?: boolean;
  /** The profile's Attendance tab, offered only when the person's hours are counted. */
  showAttendance?: boolean;
  /** Present only while an admin is logged in as someone: returns them to their own account. */
  onBackToMyAccount?: () => void;
  /**
   * Folded on a canvas page (AppFrame `canvas`): hovering opens the full sidebar *over* the page without pushing it,
   * and leaving it folds it again. The column the page sees stays at the folded width.
   */
  peekOnHover?: boolean;
  /** On a phone the sidebar is a sheet, opened by the bar over the page. */
  menuOpen?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
};

/** "⌘K" on Apple keyboards, "Ctrl K" elsewhere — read after mount, so the server's render and the first client render agree. */
const useSearchShortcutLabel = () => {
  const [label, setLabel] = useState("Ctrl K");
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setLabel("⌘K");
  }, []);
  return label;
};

/** Which keys the search hint may name: none on a screen worked by touch. */
const useSearchHint = (shortcut: string) => {
  const [touch, setTouch] = useState(false);
  useEffect(() => setTouch(window.matchMedia?.("(pointer: coarse)")?.matches ?? false), []);
  return useHint("search", true, { values: { keys: touch ? "none" : shortcut === "⌘K" ? "mac" : "pc" } });
};

/**
 * The navigation column: the company's logo slot, search, the items, Settings, and the profile block. No noddo
 * wordmark: inside the app the company is the brand.
 */
const AppSidebar: FC<SidebarProps> = ({
  collapsed = false,
  onToggle,
  topItems,
  groupLabels,
  footer,
  bottomItems,
  profile,
  company,
  onSearch,
  onSignOut,
  showTimeOff = false,
  showAttendance = false,
  onBackToMyAccount,
  peekOnHover = false,
  menuOpen,
  onMenuOpenChange,
}) => {
  const t = useTranslations("navigation");
  const pathname = usePathname();
  const searchShortcut = useSearchShortcutLabel();
  const searchHint = useSearchHint(searchShortcut);
  const [peeking, setPeeking] = useState(false);
  useEffect(() => {
    if (!peekOnHover) setPeeking(false);
  }, [peekOnHover]);
  const isPhone = useIsMobile();
  const folded = collapsed && !peeking && !isPhone;

  const { isActive } = useActiveSection([...topItems, ...bottomItems].map((item) => item.href), profile.id);

  // Whatever led to another page from the phone's menu — a row, the account menu — closes it.
  const closeMenu = useRef(onMenuOpenChange);
  closeMenu.current = onMenuOpenChange;
  useEffect(() => closeMenu.current?.(false), [pathname]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen === folded) {
      onToggle?.();
    }
  };

  const renderItem = (item: NavItem) => {
    const active = isActive(item.href);
    const badge = item.badge && item.badge > 0 ? item.badge : 0;

    return (
      <SidebarMenuItem key={item.href}>
        <SidebarMenuButton
          asChild
          isActive={active}
          tooltip={item.label}
          className={item.accent ? "text-accent-text [&>svg]:text-accent-text group-data-[state=collapsed]:[&>svg]:text-accent-text" : undefined}
        >
          <Link href={item.href} aria-current={active ? "page" : undefined} onClick={() => onMenuOpenChange?.(false)}>
            <Icon icon={item.icon} />
            <span>{item.label}</span>
            {badge > 0 &&
              (folded ? (
                <span aria-hidden className="absolute top-1.5 right-1.5 size-2 rounded-pill bg-sidebar-counter" />
              ) : (
                <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-pill bg-sidebar-counter px-1.5 text-hint font-medium text-sidebar-counter-text tabular-nums">
                  {badge > 99 ? "99+" : badge}
                </span>
              ))}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  const companyName = company?.name ?? "";

  // Home and Chat first, then each group under its label. Folded, the labels go and the icons keep the order.
  const ungrouped = topItems.filter((item) => !item.group);
  const groups = GROUP_ORDER.map((group) => ({ group, items: topItems.filter((item) => item.group === group) })).filter(
    ({ items }) => items.length > 0,
  );

  return (
    // Peeking, the column keeps its folded width: the open sidebar is absolute in the shell's row and lies over the page.
    <div className={peekOnHover ? "max-md:contents md:w-(--sidebar-collapsed) md:shrink-0 md:overflow-hidden" : "contents"}>
    <SidebarProvider open={!folded} onOpenChange={handleOpenChange} openMobile={menuOpen} onOpenMobileChange={onMenuOpenChange}>
      <Sidebar
        onMouseEnter={peekOnHover ? () => setPeeking(true) : undefined}
        onMouseLeave={peekOnHover ? () => setPeeking(false) : undefined}
        className={peeking ? "z-30 shadow-popover" : undefined}
      >
        <SidebarRail />

        {/* Folded: no expand button — hovering opens the full sidebar over the page, where the header's own button unfolds it. */}
        <SidebarHeader className="pb-1 group-data-[state=collapsed]:pt-5">
          <div className="flex h-10 items-center gap-2 group-data-[state=collapsed]:mb-2 group-data-[state=collapsed]:h-8 group-data-[state=collapsed]:justify-center">
            <Link
              href="/dashboard"
              onClick={() => onMenuOpenChange?.(false)}
              className="flex min-w-0 flex-1 items-center gap-2 rounded-control group-data-[state=collapsed]:flex-none"
              aria-label={companyName ? t("menu.companyHome", { company: companyName }) : t("menu.home")}
            >
              {company?.companyLogo ? (
                // Not next/image: an upload of unknown size from the company's address; sized and decoded off the
                // main thread so the shell neither shifts nor waits for it.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={company.companyLogo}
                  alt={companyName}
                  height={32}
                  width={160}
                  decoding="async"
                  className="h-8 max-w-40 object-contain object-left group-data-[state=collapsed]:size-8 group-data-[state=collapsed]:object-cover"
                />
              ) : (
                <>
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-control bg-accent text-body font-semibold text-on-accent">
                    {companyName.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="truncate text-body font-semibold text-primary group-data-[state=collapsed]:hidden">
                    {companyName}
                  </span>
                </>
              )}
            </Link>
            {isPhone ? <SidebarClose /> : <SidebarTrigger className="group-data-[state=collapsed]:hidden" />}
          </div>

          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                {...searchHint}
                tooltip={t("menu.search")}
                onClick={onSearch}
                className="mb-3 h-9 max-md:h-11 border border-field bg-transparent px-2.5 font-normal text-tertiary [&>svg]:text-tertiary group-data-[state=collapsed]:mb-0 group-data-[state=collapsed]:border-0"
              >
                <Icon icon={Search01Icon} />
                <span>{t("menu.search")}</span>
                <kbd className="ml-auto border-0 bg-transparent p-0 font-sans text-hint text-tertiary group-data-[state=collapsed]:hidden max-md:hidden">
                  {searchShortcut}
                </kbd>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <div className="flex flex-col gap-1">
            {ungrouped.length > 0 && <SidebarMenu>{ungrouped.map(renderItem)}</SidebarMenu>}
            {groups.map(({ group, items }) => (
              <React.Fragment key={group}>
                {groupLabels && (
                  <p
                    id={`sidebar-group-${group}`}
                    data-slot="sidebar-group-label"
                    className="mt-3 truncate px-2 text-hint font-medium text-tertiary group-data-[state=collapsed]:hidden"
                  >
                    {groupLabels[group]}
                  </p>
                )}
                <SidebarMenu aria-labelledby={groupLabels ? `sidebar-group-${group}` : undefined}>{items.map(renderItem)}</SidebarMenu>
              </React.Fragment>
            ))}
          </div>
        </SidebarContent>

        <SidebarFooter className="gap-3 group-data-[state=collapsed]:pb-5">
          <div className="flex flex-col gap-2">
            {footer}
            <SidebarMenu>{bottomItems.map(renderItem)}</SidebarMenu>
          </div>

          {/* No noddo wordmark here, unlike the design system: inside the app the company is the brand. */}
          <SidebarSeparator className="-mx-3 w-auto" />

          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    tooltip={profile.name}
                    aria-label={t("menu.account")}
                    className="h-12 max-md:h-12 gap-2 data-[state=open]:bg-sidebar-item-hover group-data-[state=collapsed]:size-10"
                  >
                    {profile.name ? (
                      <Avatar className="size-8">
                        <AvatarImage src={profile.avatarUrl ?? undefined} alt={profile.name} />
                        <AvatarFallback name={profile.name}>
                          {initialsOf(profile.name)}
                        </AvatarFallback>
                      </Avatar>
                    ) : (
                      // Still loading: a shimmering circle, not a "?" that reads as an unknown person.
                      <Skeleton className="size-8 shrink-0 rounded-pill" />
                    )}
                    <span className="flex min-w-0 flex-col text-left group-data-[state=collapsed]:hidden">
                      <span className="truncate text-body font-medium text-primary">{profile.name}</span>
                      {profile.email && <span className="truncate text-hint font-normal text-tertiary">{profile.email}</span>}
                    </span>
                  </SidebarMenuButton>
                </DropdownMenuTrigger>

                <DropdownMenuContent side="top" align="start" className="w-54">
                  <AccountMenuItems
                    profileId={profile.id}
                    showTimeOff={showTimeOff}
                    showAttendance={showAttendance}
                    onSignOut={onSignOut}
                    onBackToMyAccount={onBackToMyAccount}
                  />
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
    </SidebarProvider>
    </div>
  );
};

export default AppSidebar;
