"use client";

import { useCallback, useLayoutEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

// A write builds on the latest URL, never on the one its caller's render saw. Two traps meet here: the URL changes only
// once the router's request returns, so a second write before then must build on the first; and a debounced write can
// fire from a render held over from before a navigation, holding that render's URL. Either way the write would put back
// what an earlier one changed — a debounced search wiping out a saved view just picked. Module-level, so a remount
// loses neither.
let latest: { pathname: string; query: string } | null = null;
let pending: { pathname: string; query: string } | null = null;

/**
 * Read/write a handful of query params without touching history: the URL mirrors what the screen
 * shows, so a link reproduces the view. Empty or null values drop the param entirely.
 */
export function useUrlState() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const current = params.toString();
  // Moved after commit, so a callback from an older render reads the address committed since.
  useLayoutEffect(() => {
    if (latest?.pathname === pathname && latest.query === current) return;
    latest = { pathname, query: current };
    pending = null;
  }, [pathname, current]);

  const setParams = useCallback(
    (patch: Record<string, string | null>) => {
      const base = pending?.pathname === pathname ? pending.query
        : latest?.pathname === pathname ? latest.query
          : params.toString();
      const next = new URLSearchParams(base);
      Object.entries(patch).forEach(([key, value]) => {
        if (value === null || value === "") next.delete(key);
        else next.set(key, value);
      });
      const query = next.toString();
      pending = { pathname, query };
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [router, pathname, params],
  );

  return { params, setParams };
}
