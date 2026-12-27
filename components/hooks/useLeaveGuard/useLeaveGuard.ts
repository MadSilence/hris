"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";

/** The page's guard for unsaved changes, which also holds a press on the page's own tabs: they take this one away. */
export const useLeaveGuard = (dirty: boolean) => {
  const page = useUnsavedChangesGuard(dirty);
  const router = useRouter();
  const [tab, setTab] = useState<string | null>(null);

  useEffect(() => {
    if (!dirty) return;
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor || anchor.target === "_blank") return;
      const url = new URL(anchor.href, window.location.href);
      const here = window.location;
      if (url.origin !== here.origin || url.pathname !== here.pathname || url.search === here.search) return;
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
