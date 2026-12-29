import { useQueryClient } from "@tanstack/react-query";
import { REFERENCE_OPTIONS_QK } from "@/components/hooks/useReferenceOptions";
import type { CompanyUnitKind } from "@/models/placement";

/** The first part of every query key of a kind: its list, its tree and what hangs on them. */
export const UNIT_LIST: Record<CompanyUnitKind, string> = {
  departments: "departments",
  teams: "teams",
  offices: "offices",
  "legal-entities": "legal-entities",
};

/** The pickers that offer the kind. */
const UNIT_OPTIONS = {
  departments: "departments",
  teams: "teams",
  offices: "offices",
  "legal-entities": "legalEntities",
} as const satisfies Record<CompanyUnitKind, string>;

export const useRefreshUnits = (kind: CompanyUnitKind) => {
  const client = useQueryClient();
  /**
   * Settles when the open lists have the new rows, so a form that waits for it never shows the old ones. With "none" the
   * lists are only marked old, and the next page that opens one reads it.
   */
  return (refetchType: "active" | "none" = "active") =>
    Promise.all([
      client.invalidateQueries({ queryKey: [UNIT_LIST[kind]], refetchType }),
      client.invalidateQueries({ queryKey: [REFERENCE_OPTIONS_QK, UNIT_OPTIONS[kind]], refetchType }),
    ]);
};
