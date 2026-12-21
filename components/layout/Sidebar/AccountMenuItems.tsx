"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowTurnBackwardIcon,
  BeachIcon,
  Clock01Icon,
  Logout01Icon,
  SlidersHorizontalIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/desact/dropdown-menu";
import { Icon } from "@/components/desact/icon";
import { RowAction } from "@/components/ui/RowActionsMenu";

export type AccountMenuItemsProps = {
  /** The reader's own id; without it My profile opens the people list and the per-tab items are left out. */
  profileId?: string | null;
  /** The profile's Time off tab, offered when the person may see their own time off. */
  showTimeOff?: boolean;
  /** The profile's Attendance tab, offered only when the person's hours are counted. */
  showAttendance?: boolean;
  onSignOut: () => void;
  /** Present only while an admin is logged in as someone: returns them to their own account. */
  onBackToMyAccount?: () => void;
};

/** The reader's account menu, the same wherever it opens from — the sidebar's profile block and Home's My profile. */
export const AccountMenuItems: React.FC<AccountMenuItemsProps> = ({
  profileId,
  showTimeOff = false,
  showAttendance = false,
  onSignOut,
  onBackToMyAccount,
}) => {
  const t = useTranslations("navigation");
  const router = useRouter();
  const profileBase = profileId ? `/organization/people/${profileId}` : null;

  return (
    <>
      <RowAction icon={<Icon icon={UserIcon} size="sm" />} onClick={() => router.push(profileBase ? `${profileBase}/personal` : "/organization/people")}>
        {t("menu.myProfile")}
      </RowAction>

      {showTimeOff && profileBase && (
        <RowAction icon={<Icon icon={BeachIcon} size="sm" />} onClick={() => router.push(`${profileBase}/time-off`)}>
          {t("menu.myTimeOff")}
        </RowAction>
      )}

      {showAttendance && profileBase && (
        <RowAction icon={<Icon icon={Clock01Icon} size="sm" />} onClick={() => router.push(`${profileBase}/attendance`)}>
          {t("menu.myAttendance")}
        </RowAction>
      )}

      <DropdownMenuSeparator />

      <RowAction icon={<Icon icon={SlidersHorizontalIcon} size="sm" />} onClick={() => router.push("/preferences")}>
        {t("menu.myPreferences")}
      </RowAction>

      {onBackToMyAccount && (
        <RowAction icon={<Icon icon={ArrowTurnBackwardIcon} size="sm" />} onClick={onBackToMyAccount}>
          {t("menu.backToMyAccount")}
        </RowAction>
      )}

      {/* Logging out loses nothing, so it is the accent, never the destructive red. */}
      <DropdownMenuItem onClick={onSignOut} className="cursor-pointer text-accent">
        <Icon icon={Logout01Icon} size="sm" className="text-accent" />
        {t("menu.signOut")}
      </DropdownMenuItem>
    </>
  );
};
