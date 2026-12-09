"use client";

import useSWR from "swr";
import type { User } from "@/models/user/User";
import { internalApiClient } from "@/components/clients/apiClient";

/**
 * One person, by id. The fetcher is the hook's own: the one `UserProvider` supplies exists only on a profile.
 * The key stays `/api/users/{id}` so the profile's `fallback` still seeds it.
 */
export function useUser(userId: string) {
  return useSWR<User>(userId ? `/api/users/${userId}` : null, () => internalApiClient.get<User>(`/users/${userId}`));
}
