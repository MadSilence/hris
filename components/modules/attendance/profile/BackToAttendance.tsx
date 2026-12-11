"use client";

import { useEffect, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import BackLink from "@/components/layout/BackLink";
import { previousScreen, subscribeToTrail } from "@/lib/navigation/backTrail";

const fromAttendancePage = () => {
  const url = previousScreen()?.url;
  return Boolean(url && (url === "/attendance" || url.startsWith("/attendance?")));
};

/** "‹ Attendance" when the person came from the Attendance page; any other way in has the profile's own way out. */
export const BackToAttendance: FC = () => {
  const t = useTranslations("attendance");
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const update = () => setShown(fromAttendancePage());
    update();
    return subscribeToTrail(update);
  }, []);
  if (!shown) return null;
  return <BackLink parent={{ href: "/attendance", label: t("page.title") }} />;
};
