"use client";

import { useEffect, useState, type FC } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import BackLink from "@/components/layout/BackLink";
import { BackToAttendance } from "@/components/modules/attendance/profile/BackToAttendance";
import { previousScreen, profileOf, subscribeToTrail, type TrailEntry } from "@/lib/navigation/backTrail";

const ORGANIZATION_LISTS = ["/organization/people", "/organization/chart"];
const pathOf = (url: string) => url.split("?")[0];

/**
 * The profile's way back. From another person's profile it names that person and returns to them on the tab they
 * were on; from the Attendance page (on the Attendance tab) it says "Attendance"; any other way in — a list of the
 * Organization, Home, search, a link — says "Organization" and returns to the list as it was left.
 */
export const ProfileBackLink: FC<{ userId: string }> = ({ userId }) => {
  const tNav = useTranslations("navigation");
  const pathname = usePathname() ?? "";
  // Read after mount: the server has no trail, and the first client render must match it.
  const [previous, setPrevious] = useState<TrailEntry | null>(null);
  useEffect(() => {
    const update = () => setPrevious(previousScreen());
    update();
    return subscribeToTrail(update);
  }, []);
  const fromPerson = previous ? profileOf(previous.url) : null;
  // A row of its own above the header: a negative margin lays it over the photo.
  const className = "mb-4 leading-4.5 text-secondary";
  if (fromPerson && fromPerson !== userId.toLowerCase() && previous?.label) {
    return (
      <BackLink
        parent={{ href: pathname, label: previous.label }}
        followTrail={(entry) => profileOf(entry.url) !== null}
        className={className}
      />
    );
  }
  if (previous && pathOf(previous.url) === "/attendance" && pathname.endsWith("/attendance")) return <BackToAttendance />;
  const list = ORGANIZATION_LISTS.find((path) => previous && pathOf(previous.url) === path) ?? ORGANIZATION_LISTS[0];
  return <BackLink parent={{ href: list, label: tNav("menu.organization") }} className={className} />;
};
