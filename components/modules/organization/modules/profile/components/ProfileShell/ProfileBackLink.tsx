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
 * were on; from the Organization lists it says "Organization" and returns to the list as it was left; from the
 * Attendance page (on the Attendance tab) it says "Attendance". Any other way in has none.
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
  if (!previous) return null;

  const fromPerson = profileOf(previous.url);
  // A row of its own above the header: a negative margin lays it over the photo.
  const className = "mb-4 leading-4.5 text-secondary";
  if (fromPerson && fromPerson !== userId.toLowerCase() && previous.label) {
    return (
      <BackLink
        parent={{ href: pathname, label: previous.label }}
        followTrail={(entry) => profileOf(entry.url) !== null}
        className={className}
      />
    );
  }
  const list = ORGANIZATION_LISTS.find((path) => pathOf(previous.url) === path);
  if (list) {
    return <BackLink parent={{ href: list, label: tNav("menu.organization") }} className={className} />;
  }
  return <BackToAttendance />;
};
