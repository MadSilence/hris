"use client";

import * as React from "react";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";

type ProfileEditGuardValue = {
  /** True while the open tab holds an unsaved draft. */
  isDirty: boolean;
  /** `save` lets the question offer Save; it answers whether the draft was saved. `changes`: how many fields differ. */
  setDirty: (dirty: boolean, save?: () => Promise<boolean>, changes?: number) => void;
  /** For a way out that is no link (a menu item): asks first while a draft is unsaved, else goes there. */
  leaveTo: (href: string) => void;
};

const ProfileEditGuardContext = createContext<ProfileEditGuardValue | null>(null);

/**
 * Asks before an unsaved draft of the profile is left. While there is one, every link on the page is held — a tab, a
 * person's name, Back, the sidebar — so a link needs nothing of its own. One tab is open at a time, so there is one
 * draft; the question lives above the header, the tabs and the tab content.
 */
export function ProfileEditGuardProvider({ children }: { children: React.ReactNode }) {
  const [isDirty, setIsDirty] = useState(false);
  const [changes, setChanges] = useState<number | undefined>(undefined);
  const saveRef = useRef<(() => Promise<boolean>) | undefined>(undefined);
  const { pendingHref, leaveTo, stay, leave } = useUnsavedChangesGuard(isDirty);
  const leaveToRef = useRef(leaveTo);
  leaveToRef.current = leaveTo;

  const setDirty = useCallback((dirty: boolean, save?: () => Promise<boolean>, count?: number) => {
    saveRef.current = dirty ? save : undefined;
    setIsDirty(dirty);
    // Leaving takes the draft away while the question still closes: its count stays as it was.
    if (dirty) setChanges(count);
  }, []);

  const value = useMemo(
    () => ({ isDirty, setDirty, leaveTo: (href: string) => leaveToRef.current(href) }),
    [isDirty, setDirty],
  );

  return (
    <ProfileEditGuardContext.Provider value={value}>
      {children}
      <ConfirmCancelModal
        isOpen={!!pendingHref}
        onSaveAction={() => saveRef.current?.() ?? Promise.resolve(false)}
        onCancelAction={stay}
        onConfirmAction={leave}
        changes={changes}
      />
    </ProfileEditGuardContext.Provider>
  );
}

/** Outside a profile nothing is guarded: a draft is nobody's to ask about, and `leaveTo` just goes. */
export const useProfileEditGuard = (): ProfileEditGuardValue => {
  const router = useRouter();
  const guard = useContext(ProfileEditGuardContext);
  return guard ?? { isDirty: false, setDirty: noop, leaveTo: (href) => router.push(href) };
};

const noop = () => {};
