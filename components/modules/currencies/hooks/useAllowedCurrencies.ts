"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { setAllowedCurrencies } from "@/models/attribute/managedCatalogs";
import type { AllowedCurrency } from "@/models/currency";

export const currenciesQueryKey = ["CURRENCIES"] as const;

/**
 * The currencies money may be written in, from the backend's one list (SALARY_DESIGN.md § 3.6). Read once per visit:
 * it changes with a release, not with anybody's edit. Every currency option of a MONEY field reads it through
 * `getCatalogOptions(CURRENCY)`, so the list is handed to the catalogue as soon as it arrives.
 */
export const useAllowedCurrencies = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<AllowedCurrency[]>({
    queryKey: currenciesQueryKey,
    queryFn: async () => {
      const list = await internalApiClient.get<AllowedCurrency[]>("/currencies");
      setAllowedCurrencies(list.map((c) => c.code));
      return list;
    },
    staleTime: Infinity,
    gcTime: Infinity,
  });
};
