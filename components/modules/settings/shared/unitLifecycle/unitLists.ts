import { useQueryClient } from "@tanstack/react-query";
import { REFERENCE_OPTIONS_QK } from "@/components/hooks/useReferenceOptions";
import { jobCatalogQueryKeys } from "@/components/modules/settings/modules/jobcatalog/jobCatalogQueryKeys";
import type { CompanyUnitKind, PlacementKind } from "@/models/placement";

/** The first part of every query key of a kind: its list, its tree and what hangs on them. */
export const UNIT_LIST: Record<CompanyUnitKind, string> = {
  departments: "departments",
  teams: "teams",
  offices: "offices",
  "legal-entities": "legal-entities",
};

const CATALOGUE = {
  lists: [jobCatalogQueryKeys.families, jobCatalogQueryKeys.ladder],
  options: ["jobs", "levels"],
};

/** What shows a kind: its lists, and the pickers that offer it. The job catalogue is one list, so its two kinds share theirs. */
const SHOWN_IN: Record<PlacementKind, { lists: (readonly string[])[]; options: string[] }> = {
  departments: { lists: [[UNIT_LIST.departments]], options: ["departments"] },
  teams: { lists: [[UNIT_LIST.teams]], options: ["teams"] },
  offices: { lists: [[UNIT_LIST.offices]], options: ["offices"] },
  "legal-entities": { lists: [[UNIT_LIST["legal-entities"]]], options: ["legalEntities"] },
  "job-roles": CATALOGUE,
  "job-family": CATALOGUE,
};

export const useRefreshUnits = (kind: PlacementKind) => {
  const client = useQueryClient();
  /**
   * Settles when the open lists have the new rows, so a form that waits for it never shows the old ones. With "none" the
   * lists are only marked old, and the next page that opens one reads it.
   */
  return (refetchType: "active" | "none" = "active") =>
    Promise.all(
      [...SHOWN_IN[kind].lists, ...SHOWN_IN[kind].options.map((options) => [REFERENCE_OPTIONS_QK, options])]
        .map((queryKey) => client.invalidateQueries({ queryKey, refetchType })),
    );
};
