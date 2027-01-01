import type { CompanyUnitKind } from "@/models/placement";

/** The first part of every query key of a kind: its list, its tree and what hangs on them. */
export const UNIT_LIST: Record<CompanyUnitKind, string> = {
  departments: "departments",
  teams: "teams",
  offices: "offices",
  "legal-entities": "legal-entities",
};
