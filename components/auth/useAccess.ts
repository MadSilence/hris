"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider/AppDataProvider";
import { InternalApiClient } from "@/components/clients/apiClient";
import { UnauthorizedError } from "@/components/clients/exceptions";
import { AccessAction, AccessCheck, AccessScope, canAccess, EffectiveAccess, ResourceCode, } from "@/models/access";
import { accessQueryKeys } from "./accessQueryKeys";
import { clearPermissionsStorage, PERMISSIONS_STORAGE_KEY } from "./permissionsStorage";

type StorageSchema = {
  version: number;
  etag: string;
  payload: EffectiveAccess;
};

// 3: the payload carries `admin` (the Admin role).
const STORAGE_VERSION = 3;

function loadFromStorage(): { etag: string | null; payload: EffectiveAccess | null } {
  if (typeof window === "undefined") return { etag: null, payload: null };
  try {
    const raw = localStorage.getItem(PERMISSIONS_STORAGE_KEY);
    if (!raw) return { etag: null, payload: null };
    const data = JSON.parse(raw) as StorageSchema;
    if (data.version !== STORAGE_VERSION) {
      localStorage.removeItem(PERMISSIONS_STORAGE_KEY);
      return { etag: null, payload: null };
    }
    return { etag: data.etag, payload: data.payload };
  } catch {
    return { etag: null, payload: null };
  }
}

function saveToStorage(etag: string, payload: EffectiveAccess) {
  try {
    const data: StorageSchema = { version: STORAGE_VERSION, etag, payload };
    localStorage.setItem(PERMISSIONS_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

// Clears cached access and forces re-login. Only for places that know the session is gone —
// ordinary 401s are judged by the API client, which probes before throwing anyone out.
export function forceReauthRedirect() {
  clearPermissionsStorage();
  if (typeof window !== "undefined" && window.location.pathname !== "/login") {
    window.location.href = "/login";
  }
}

async function fetchMeAccess(internalApiClient: InternalApiClient): Promise<EffectiveAccess | null> {
  const path = typeof window !== "undefined" ? window.location.pathname : "";
  if (path === "/login" || path.startsWith("/auth")) return null;

  // `has_session` is deliberately NOT consulted: it is the only non-httpOnly cookie, so the first one a script
  // or "clear site data" removes while the session survives — and `null` here would read as "may do nothing".
  // A dead session answers 401, which `InternalApiClient` handles (refresh, probe, then redirect).

  const { etag, payload: cachedPayload } = loadFromStorage();

  const headers: HeadersInit = {};
  if (etag && cachedPayload) {
    headers["If-None-Match"] = etag;
  }

  try {
    const response = await internalApiClient.fetch("/me/access", { headers });

    if (response.status === 304) {
      return cachedPayload;
    }

    const payload = (await response.json()) as EffectiveAccess;
    const newEtag = response.headers.get("ETag");
    if (newEtag) {
      saveToStorage(newEtag, payload);
    }
    return payload;
  } catch (err) {
    // 401: the cached snapshot is worthless — drop it and answer "no access yet". The API client decides
    // whether the session is really gone.
    if (err instanceof UnauthorizedError) {
      clearPermissionsStorage();
      return null;
    }
    throw err;
  }
}

const noSubscription = () => () => {};

/** `false` on the server and during hydration, `true` after — so a value read from the browser cannot mismatch. */
const useHydrated = () => useSyncExternalStore(noSubscription, () => true, () => false);

export function useAccess() {
  const { internalApiClient } = useAppDataContext();
  const hydrated = useHydrated();
  // The last answer this browser was given, so pages draw at once while `/me/access` is asked again. Only after
  // hydration, or the first client render differs from the server's. UI gating only: Java decides every request.
  const cached = useMemo(() => (hydrated ? loadFromStorage().payload : null), [hydrated]);

  const query = useQuery<EffectiveAccess | null>({
    queryKey: accessQueryKeys.meAccess(),
    queryFn: () => fetchMeAccess(internalApiClient),
    staleTime: 60_000,
    retry: false,
    placeholderData: cached ?? undefined,
  });

  // While React hydrates, answer what the server answered ("not known yet") even when the query holds data: a page
  // under a Suspense boundary hydrates after the sidebar has read /me/access.
  return {
    access: hydrated ? query.data ?? null : null,
    loading: !hydrated || query.isLoading,
    error: query.error,
    /** We do not know what this person may do, as opposed to knowing they may not (e.g. the backend is down). */
    unavailable: hydrated && !!query.error && !query.data,
    refresh: query.refetch,
  };
}

export function useInvalidateAccessQuery() {
  const queryClient = useQueryClient();
  return useCallback(async () => {
    clearPermissionsStorage();
    await queryClient.invalidateQueries({ queryKey: accessQueryKeys.meAccess() });
  }, [queryClient]);
}

export function useCanAccess(resource: ResourceCode, action: AccessAction, scope?: AccessScope): boolean {
  const { access } = useAccess();
  return canAccess({ access, resource, action, scope });
}

export function useCanAny(checks: AccessCheck[]): boolean {
  const { access } = useAccess();
  return checks.some((check) => canAccess({ access, ...check }));
}

export function useCanAll(checks: AccessCheck[]): boolean {
  const { access } = useAccess();
  return checks.every((check) => canAccess({ access, ...check }));
}
