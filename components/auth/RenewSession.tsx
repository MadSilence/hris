"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { sessionNavigation } from "@/components/clients/apiClient/internalApiClient";

const REFRESH_PATH = "/api/auth/refresh";
const LAST_RENEWAL_KEY = "noddo.serverRenderRenewedAt";
/** A second 401 this soon after a renewal is not an expired token any more — it is a session that is gone. */
const RETRY_WINDOW_MS = 15_000;

const renewedJustNow = (): boolean => {
  try {
    const at = Number(window.sessionStorage.getItem(LAST_RENEWAL_KEY) ?? 0);
    return Date.now() - at < RETRY_WINDOW_MS;
  } catch {
    return false;
  }
};

const markRenewed = () => {
  try {
    window.sessionStorage.setItem(LAST_RENEWAL_KEY, String(Date.now()));
  } catch {
    // Storage blocked: the retry window is lost, the renewal itself is not.
  }
};

/**
 * Rendered by a server component whose read got a 401. Server components cannot write cookies, and spending the
 * refresh token without writing it back would strand the browser with a rotated-away one — so renew here, once, then
 * re-render. Only a refused renewal, or a 401 right after one, goes to the login.
 */
export function RenewSession() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    if (renewedJustNow()) {
      sessionNavigation.redirectToLogin();
      return;
    }
    fetch(REFRESH_PATH, { method: "POST", credentials: "same-origin", cache: "no-store" })
      .then((response) => response.ok)
      .catch(() => false)
      .then((renewed) => {
        if (cancelled) return;
        if (!renewed) {
          sessionNavigation.redirectToLogin();
          return;
        }
        markRenewed();
        router.refresh();
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  return null;
}
