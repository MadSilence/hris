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
  /** Settles when the open lists have the new rows, so a form that waits for it never shows the old ones. */
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: [UNIT_LIST[kind]] }),
      client.invalidateQueries({ queryKey: [REFERENCE_OPTIONS_QK, UNIT_OPTIONS[kind]] }),
    ]);
};
