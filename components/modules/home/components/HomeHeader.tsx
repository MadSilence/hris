"use client";

import React, { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { AccountMenuItems } from "@/components/layout/Sidebar/AccountMenuItems";
import { useCanAccess } from "@/components/auth/useAccess";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { useReaderToday } from "@/components/hooks/useReaderToday";
import { useSignOut } from "@/components/modules/auth/hooks/useSignOut";
import { cn } from "@/lib/cn";
import { useShortDates } from "@/lib/date";
import type { HomeHeaderStyle } from "@/models/home";
import { greetingFor, hourInZone } from "@/lib/zonedTime";
import { displayName, givenName, initialsOf } from "@/models/user/personName";

const noSubscribe = () => () => {};

/**
 * The band behind the top of Home: the company accent as a gradient with one quiet ring — or, with the Light header,
 * white with the ring in the muted accent. It sits behind the page's own padding, so the first row of widgets rises
 * over it. `height` is Edit home's.
 */
export const HomeBand: React.FC<{ style: HomeHeaderStyle; height?: number }> = ({ style, height }) => (
  <div
    aria-hidden
    style={height ? { height } : undefined}
    className={cn("pointer-events-none absolute inset-x-0 top-0 h-[380px] overflow-hidden max-[1281px]:h-[420px]", style === "COLOUR" && "home-band")}
  >
    {/*
      * The ring belongs to the content column, not the window: My profile and the AI box always sit the same way
      * against it, and a wide window shows plain band to its right. Its centre is 17 inside the column's right edge
      * and 33 below the band's top; the padding and the 1200 column repeat the page's own.
      */}
    <div className="h-full px-(--page-padding-narrow) xl:px-(--page-padding)">
      <div className="relative mx-auto h-full max-w-[1200px]">
        <span
          className={cn(
            "absolute -top-[267px] -right-[283px] size-[600px] rounded-pill border-[80px]",
            style === "COLOUR" ? "home-ring-colour" : "home-ring-light",
          )}
        />
      </div>
    </div>
  </div>
);

/** My profile: the same account menu as the sidebar's profile block, opened from the pill. */
export const ProfileMenu: React.FC<{ style: HomeHeaderStyle }> = ({ style }) => {
  const t = useTranslations("home");
  const signOut = useSignOut();
  const { user, userId } = useCurrentUser();
  const canSeeTimeOff = useCanAccess("PEOPLE.TIME_OFF", "VIEW");
  // Only a person whose own hours are counted has an Attendance tab to open.
  const attendanceTracked = useUserSettings().data?.attendanceTracked !== false;
  const canSeeAttendance = useCanAccess("PEOPLE.ATTENDANCE", "VIEW") && attendanceTracked;
  const name = displayName(user ?? {});

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("profileMenu.label")}
          className={cn(
            "flex h-11 items-center gap-2 rounded-pill border pr-3.5 pl-1 text-home-pill transition-colors",
            style === "COLOUR"
              ? "band-glass on-band hover:opacity-90"
              : "border-divider bg-card text-primary hover:border-strong hover:bg-subtle",
          )}
        >
          <Avatar className="size-[34px]">
            {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
            <AvatarFallback name={name}>{initialsOf(name)}</AvatarFallback>
          </Avatar>
          {t("header.myProfile")}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-54">
        <AccountMenuItems
          profileId={userId}
          showTimeOff={canSeeTimeOff}
          showAttendance={canSeeAttendance}
          onSignOut={() => void signOut()}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

/**
 * The date and "Good afternoon, Ulia": the hour and the date are the reader's own, the company's where they set no zone. A long
 * name wraps and is never cut. Drawn in the browser only — the hour is the reader's clock, so a server-rendered
 * greeting fails to hydrate. On the reader's work anniversary the years stand in for the hour. `faded` while the AI box is open over the row, not in the narrow layout.
 */
export const Greeting: React.FC<{ style: HomeHeaderStyle; faded?: boolean; years?: number | null }> = ({ style, faded, years }) => {
  const t = useTranslations("home");
  const tNav = useTranslations("navigation");
  const dates = useShortDates();
  const { user } = useCurrentUser();
  const settings = useUserSettings();
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false);
  const now = new Date();
  const companyZone = settings.data?.companyTimeZone ?? null;
  const hour = hourInZone(now, settings.data?.timeZone ?? companyZone);
  const today = useReaderToday();
  const name = givenName(user ?? {}) || undefined;

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-2.5 transition-opacity duration-150",
        faded && "@min-[1000px]:pointer-events-none @min-[1000px]:opacity-0",
      )}
    >
      <p className={cn("text-body font-medium", style === "COLOUR" ? "on-band-tint" : "text-accent-text")}>
        {inBrowser ? dates.long(today, { weekday: true, hideYear: true }) : " "}
      </p>
      {/* A back link on the next screen names Home, not the greeting. */}
      <h1
        data-back-label={tNav("menu.home")}
        className={cn("text-home-greeting break-words", style === "COLOUR" ? "on-band" : "text-primary")}
      >
        {years ? t("greeting.years", { count: years, hasName: name ? "yes" : "no", name: name ?? "" }) : t("greeting.line", { part: inBrowser ? greetingFor(hour) : "welcome", hasName: name ? "yes" : "no", name: name ?? "" })}
      </h1>
    </div>
  );
};
