"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider/AppDataProvider";
import type { OrgChartUnit, OrgChartUnitType } from "@/models/orgChart/OrgChartUnit";

export const ORG_CHART_UNITS_QK = "ORG_CHART_UNITS";

/** Departments or teams as a tree, counted within what the reader may see; not read until asked for. */
export const useOrgChartUnits = (type: OrgChartUnitType | null) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<OrgChartUnit[]>({
    queryKey: [ORG_CHART_UNITS_QK, type],
    queryFn: () => internalApiClient.get<OrgChartUnit[]>(`/users/org-chart/units?type=${type}`),
    enabled: type !== null,
  });
};
