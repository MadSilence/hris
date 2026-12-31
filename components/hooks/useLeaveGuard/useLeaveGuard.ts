"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { linkTakingTheTab } from "@/components/hooks/useUnsavedChangesGuard/linkTakingTheTab";

/** The page's guard for unsaved changes, which also holds a press on the page's own tabs: they take this one away. */
export const useLeaveGuard = (dirty: boolean) => {
  const page = useUnsavedChangesGuard(dirty);
  const router = useRouter();
  const [tab, setTab] = useState<string | null>(null);

  useEffect(() => {
    if (!dirty) return;
    const onClick = (event: MouseEvent) => {
      const url = linkTakingTheTab(event);
      if (!url || url.pathname !== window.location.pathname || url.search === window.location.search) return;
      event.preventDefault();
      event.stopPropagation();
      setTab(`${url.pathname}${url.search}`);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [dirty]);

  return {
    asking: page.pendingHref !== null || tab !== null,
    stay: () => {
      page.stay();
      setTab(null);
    },
    leave: () => {
      if (tab) router.replace(tab, { scroll: false });
      setTab(null);
      page.leave();
    },
  };
};
