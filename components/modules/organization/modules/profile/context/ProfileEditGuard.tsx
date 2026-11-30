"use client";

import * as React from "react";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";

type ProfileEditGuardValue = {
  /** True while some section of the profile holds an unsaved draft. */
  isDirty: boolean;
  setDirty: (dirty: boolean) => void;
  /**
   * For a link inside the profile (a tab, the header's next leave): while a draft is unsaved it stops the click and asks
   * before leaving; otherwise the link is followed as usual.
   */
  guardLink: (event: React.MouseEvent, href: string) => void;
};

const ProfileEditGuardContext = createContext<ProfileEditGuardValue>({
  isDirty: false,
  setDirty: () => {},
  guardLink: () => {},
});

/**
 * Lets the links of the profile know that a tab below them has unsaved changes. The App Router has no
 * navigation-blocking hook, so the only way to catch an in-app navigation is for the link to ask before it is followed
 * — which means the dirty flag, and the question, live above the header, the tabs and the tab content.
 */
export function ProfileEditGuardProvider({ children }: { children: React.ReactNode }) {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const pathname = usePathname();
  const [dirtySections, setDirtySections] = useState(0);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  // Counted rather than a boolean: sections mount and unmount independently, and a leaving section
  // resetting the flag must not clear another section's pending draft.
  const setDirty = useCallback((dirty: boolean) => {
    setDirtySections((count) => {
      const next = dirty ? 1 : 0;
      return next === count ? count : next;
    });
  }, []);

  const isDirty = dirtySections > 0;

  const guardLink = useCallback(
    (event: React.MouseEvent, href: string) => {
      // Leaving unmounts the editor, so an unsaved draft would vanish silently.
      if (isDirty && href !== pathname) {
        event.preventDefault();
        setPendingHref(href);
      }
    },
    [isDirty, pathname],
  );

  const value = useMemo(() => ({ isDirty, setDirty, guardLink }), [isDirty, setDirty, guardLink]);

  return (
    <ProfileEditGuardContext.Provider value={value}>
      {children}
      <ConfirmCancelModal
        isOpen={!!pendingHref}
        // The owner's wording (person-profile plan 9.3): the question is about leaving, not discarding.
        title={t("profile.leaveGuard.title")}
        description={t("profile.leaveGuard.description")}
        cancelText={tCommon("actions.keepEditing")}
        confirmText={t("profile.leaveGuard.confirm")}
        onCancelAction={() => setPendingHref(null)}
        onConfirmAction={() => {
          const href = pendingHref;
          setPendingHref(null);
          if (href) router.push(href);
        }}
      />
    </ProfileEditGuardContext.Provider>
  );
}

export const useProfileEditGuard = () => useContext(ProfileEditGuardContext);
