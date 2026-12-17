"use client";

import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { ATTRIBUTE_GROUPS_QUERY_KEY } from "@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups";
import type { AttributeGroup } from "@/models/attribute/AttributeGroup";
import type { City, PublicProfile, SkillSuggestion } from "@/models/publicProfile";

export const publicProfileQueryKeys = {
  root: ["PUBLIC_PROFILE"] as const,
  person: (userId: string) => ["PUBLIC_PROFILE", userId] as const,
  skills: (q: string) => ["PUBLIC_PROFILE", "SKILLS", q] as const,
  cities: (q: string) => ["PUBLIC_PROFILE", "CITIES", q] as const,
};

const SUGGESTIONS = 8;

const qs = (params: Record<string, string>) => `?${new URLSearchParams(params).toString()}`;

/** The page about one person. A refusal is an answer, not a failure to retry. */
export const usePublicProfile = (userId: string) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PublicProfile>({
    queryKey: publicProfileQueryKeys.person(userId),
    queryFn: () => internalApiClient.get<PublicProfile>(`/users/${userId}/public-profile`),
    retry: false,
  });
};

export const useInvalidatePublicProfile = (userId: string) => {
  const client = useQueryClient();
  return useCallback(
    () => client.invalidateQueries({ queryKey: publicProfileQueryKeys.person(userId) }),
    [client, userId],
  );
};

/** The company's skills that match what is typed, most held first — the edit's suggestions. */
export const useSkillSuggestions = (q: string, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  const term = q.trim();
  return useQuery<SkillSuggestion[]>({
    queryKey: publicProfileQueryKeys.skills(term),
    queryFn: () => internalApiClient.get<SkillSuggestion[]>(`/skills${qs({ query: term, limit: String(SUGGESTIONS) })}`),
    enabled: enabled && term.length > 0,
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
};

/** Cities to be based in that match what is typed. */
export const useCitySuggestions = (q: string, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  const term = q.trim();
  return useQuery<City[]>({
    queryKey: publicProfileQueryKeys.cities(term),
    queryFn: () => internalApiClient.get<City[]>(`/cities${qs({ query: term, limit: String(SUGGESTIONS) })}`),
    enabled: enabled && term.length > 0,
    staleTime: 5 * 60_000,
    placeholderData: keepPreviousData,
  });
};

/**
 * The People table's column id of the seeded Skills field (`attr:<id>`), found by its key whatever the company renamed
 * it to; null until the field list arrives, or when the company has no such field.
 */
export const useSkillsFieldId = (enabled = true): string | null => {
  const { internalApiClient } = useAppDataContext();
  // The same read, and cache, as the field settings — kept off until a caller needs it.
  const groups = useQuery<AttributeGroup[]>({
    queryKey: [ATTRIBUTE_GROUPS_QUERY_KEY],
    queryFn: () => internalApiClient.get<AttributeGroup[]>("/groups"),
    staleTime: 5 * 60 * 1000,
    enabled,
  });
  return useMemo(() => {
    for (const group of groups.data ?? []) {
      const skills = (group.attributes ?? []).find((a) => a.systemKey === "SKILLS");
      if (skills) return `attr:${skills.id}`;
    }
    return null;
  }, [groups.data]);
};
