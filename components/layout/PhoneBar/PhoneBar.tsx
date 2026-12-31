"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { HistoryIcon, InboxIcon, Menu01Icon, Settings01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useUser } from "@/components/hooks/useUser/useUser";
import { displayName } from "@/models/user/personName";
import { useActiveSection } from "@/components/layout/Sidebar/useActiveSection";

type PhoneBarProps = {
  /** Every section of the menu, those this reader is not offered too: a page they can open is still named by its own. */
  sections: { label: string; href: string }[];
  profileId: string;
  companyName: string;
  waiting: number;
  onMenu: () => void;
};

const button =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-control text-primary outline-none hover:bg-subtle focus-visible:shadow-focus";

/** The bar over a page on a phone, where the menu is a sheet: the menu's button, the section's name, the inbox. */
export const PhoneBar = ({ sections, profileId, companyName, waiting, onMenu }: PhoneBarProps) => {
  const t = useTranslations("navigation.menu");
  const pathname = usePathname();
  const { isActive, onOwnProfile } = useActiveSection(sections.map((s) => s.href), profileId);
  // On a colleague's profile whose it is says more than the section it was opened from.
  const colleague = useUser(onOwnProfile ? "" : pathname.match(/^\/organization\/people\/([^/]+)/)?.[1] ?? "").data;
  const title =
    colleague ? displayName(colleague)
    : sections.find((s) => isActive(s.href))?.label
      ?? (onOwnProfile ? t("myProfile") : pathname.startsWith("/preferences") ? t("myPreferences") : companyName);

  return (
    <header className="box-content flex h-14 shrink-0 items-center gap-1 border-b border-divider bg-page px-2 md:hidden">
      <button type="button" aria-label={t("open")} aria-haspopup="dialog" onClick={onMenu} className={button}>
        <Icon icon={Menu01Icon} className="size-5.5" />
      </button>
      <span className="min-w-0 flex-1 truncate text-phone-title text-primary">{title}</span>
      {pathname === "/inbox" ? (
        <>
          <Link href="/inbox/history" aria-label={t("inboxHistory")} className={button}>
            <Icon icon={HistoryIcon} className="size-5" />
          </Link>
          <Link href="/preferences#notifications" aria-label={t("inboxSettings")} className={button}>
            <Icon icon={Settings01Icon} className="size-5" />
          </Link>
        </>
      ) : (
      <Link href="/inbox" aria-label={waiting > 0 ? t("inboxWaiting", { count: waiting }) : t("inbox")} className={`relative ${button}`}>
        <Icon icon={InboxIcon} className="size-5" />
        {waiting > 0 ? <span aria-hidden className="absolute top-2 left-6 size-3.25 rounded-pill border-2 border-page bg-accent" /> : null}
      </Link>
      )}
    </header>
  );
};
