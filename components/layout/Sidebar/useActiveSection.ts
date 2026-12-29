"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { previousScreen, profileOf, subscribeToTrail } from "@/lib/navigation/backTrail";

const OPENING_LISTS = ["/inbox"];

/** A form to fill in is an inbox item wherever it was opened: from Home's cards it keeps the Inbox lit, not Forms. */
const INBOX_ITEMS = ["/forms/answer/"];

const under = (path: string | undefined, href: string) => path === href || Boolean(path?.startsWith(`${href}/`));

/** Which of the menu's sections the page belongs to, and whether it is the reader's own profile, which is in none. */
export const useActiveSection = (hrefs: string[], profileId: string): { isActive: (href: string) => boolean; onOwnProfile: boolean } => {
  const pathname = usePathname();
  // A page opened from a list of things that live elsewhere (the inbox) keeps that list lit, matching its back link —
  // one lit item, never the list and the page's own section.
  const [openedFrom, setOpenedFrom] = useState<string | null>(null);
  useEffect(() => {
    const update = () => {
      const previous = previousScreen()?.url.split("?")[0];
      const here = OPENING_LISTS.some((href) => under(pathname, href));
      const fromList = OPENING_LISTS.find((href) => under(previous, href)) ?? null;
      const fromHome = (previous === "/" || previous === "/dashboard") && INBOX_ITEMS.some((prefix) => pathname.startsWith(prefix)) ? "/inbox" : null;
      setOpenedFrom(here ? null : (fromList ?? fromHome));
    };
    update();
    return subscribeToTrail(update);
  }, [pathname]);
  // One's own profile is reached from the profile block, not from Organization: no item is lit there.
  const onOwnProfile = Boolean(profileId) && profileOf(pathname) === profileId.toLowerCase();
  // A section's own address is the section, whatever screen it was reached from.
  const onSection = hrefs.some((href) => href === pathname);
  const isActive = (href: string) =>
    !onOwnProfile && (openedFrom && !onSection ? href === openedFrom : pathname === href || pathname.startsWith(`${href}/`));
  return { isActive, onOwnProfile };
};
