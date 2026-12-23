"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { ReferenceValueSource } from "@/models/user/fields";
import type { PeopleGroupingParam } from "@/api/modules/users/dto";

export type ReferenceOption = { id: string; label: string };

/** Whoever changes a catalogue's records invalidates `[REFERENCE_OPTIONS_QK, source]`. */
export const REFERENCE_OPTIONS_QK = "REFERENCE_OPTIONS";

/**
 * Where each reference catalogue is read from — one map for the whole app.
 * `people` is absent on purpose: employees are searched through a picker, never enumerated.
 */
export const REFERENCE_ENDPOINTS: Partial<Record<ReferenceValueSource, string>> = {
  departments: "/departments",
  teams: "/teams",
  offices: "/office",
  legalEntities: "/legal-entity",
  calendars: "/public-holiday/calendars",
  jobs: "/jobs",
  levels: "/job-levels",
  roles: "/roles",
  policies: "/time-off/policies",
};

type RefRow = { id: string; name: string; year?: number; archived?: boolean };

/**
 * `grouping`: read a department, team or office list the way a list of people groups by it — `/users/group-options`,
 * gated by the column rather than by the settings catalogue (`components/audience/peopleListFilter`).
 *
 * `options` is what a picker offers: archived records are left out. `known` keeps them, to name a value held already.
 */
export const useReferenceOptions = (
  source: ReferenceValueSource | undefined,
  enabled = true,
  grouping?: PeopleGroupingParam,
) => {
  const { internalApiClient } = useAppDataContext();
  const endpoint = grouping ? `/users/group-options?by=${grouping}` : source ? REFERENCE_ENDPOINTS[source] : undefined;

  const query = useQuery<RefRow[]>({
    queryKey: [REFERENCE_OPTIONS_QK, source, grouping ?? null],
    enabled: Boolean(endpoint) && enabled,
    staleTime: 5 * 60 * 1000,
    queryFn: () => internalApiClient.get<RefRow[]>(endpoint as string),
  });

  const toOption = (row: RefRow): ReferenceOption => ({
    id: row.id,
    // Calendars repeat their name per year, so the year is part of the label or they read as dupes.
    label: row.year != null ? `${row.name} (${row.year})` : row.name,
  });
  const rows = query.data ?? [];

  return {
    options: rows.filter((row) => !row.archived).map(toOption),
    known: rows.map(toOption),
    isLoading: query.isLoading,
    isError: query.isError,
    isRead: query.isSuccess,
    hasEndpoint: Boolean(endpoint),
  };
};

/** The offered options plus the held values that are no longer offered, so a picker still shows what is set. */
export const withHeld = (
  options: ReferenceOption[],
  known: ReferenceOption[],
  held: (string | null | undefined)[],
): ReferenceOption[] => {
  const missing = known.filter((o) => held.includes(o.id) && !options.some((offered) => offered.id === o.id));
  return missing.length > 0 ? [...options, ...missing] : options;
};
