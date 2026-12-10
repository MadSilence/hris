"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { OPEN_SEARCH_PARAM } from "@/components/modules/search/utils";

/** Opens the quick search once for `?search=1`, then drops the query so a reload does not open it again. */
export function OpenSearchFromLink({ onOpen }: { onOpen: () => void }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const asked = params.get(OPEN_SEARCH_PARAM) === "1";

  useEffect(() => {
    if (!asked) return;
    onOpen();
    const rest = new URLSearchParams(params.toString());
    rest.delete(OPEN_SEARCH_PARAM);
    const query = rest.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [asked, onOpen, params, pathname, router]);

  return null;
}
