"use client";

import { useEffect, useState, type FC } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import BackLink from "@/components/layout/BackLink";
import { previousScreen, subscribeToTrail } from "@/lib/navigation/backTrail";

const fromAttendancePage = () => {
  const url = previousScreen()?.url;
  return Boolean(url && (url === "/attendance" || url.startsWith("/attendance?")));
};

/**
 * "‹ Attendance" over the profile when its Attendance tab was opened from the Attendance page; any other way in has the
 * profile's own way out. It returns to the page as it was left — the period, the tab and the view are in its address.
 */
export const BackToAttendance: FC = () => {
  const t = useTranslations("attendance");
  const onTab = usePathname()?.endsWith("/attendance") ?? false;
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const update = () => setShown(fromAttendancePage());
    update();
    return subscribeToTrail(update);
  }, []);
  if (!shown || !onTab) return null;
  // Above the profile's header, closer to it than the page's own top: the header keeps its own air.
  return (
    <BackLink
      parent={{ href: "/attendance", label: t("page.title") }}
      className="-mt-2 -mb-2 leading-4.5 text-secondary"
    />
  );
};
