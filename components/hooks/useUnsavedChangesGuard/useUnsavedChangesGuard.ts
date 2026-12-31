"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { linkTakingTheTab } from "./linkTakingTheTab";

/**
 * The App Router cannot block a navigation, so this catches the two ways out of a page with a draft: closing or
 * reloading the tab (`beforeunload`), and clicking an in-app link, which is held until the reader confirms.
 */
export function useUnsavedChangesGuard(dirty: boolean) {
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    const onClick = (event: MouseEvent) => {
      const url = linkTakingTheTab(event);
      if (!url || url.pathname === window.location.pathname) return;
      event.preventDefault();
      event.stopPropagation();
      setPendingHref(`${url.pathname}${url.search}${url.hash}`);
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  return {
    pendingHref,
    /** For a way out that is no link: goes there, or asks first while there is a draft. */
    leaveTo: (href: string) => {
      if (dirty) setPendingHref(href);
      else router.push(href);
    },
    stay: () => setPendingHref(null),
    leave: () => {
      const href = pendingHref;
      setPendingHref(null);
      if (href) router.push(href);
    },
  };
}
