import { canAccess, type ResourceCode, type EffectiveAccess } from "@/models/access";

export type PlaceKind = "offices" | "legalEntities";

/** Where each kind lives: its pages, its API and the right that opens it. */
export const PLACES: Record<PlaceKind, { href: string; api: "offices" | "legal-entities"; resource: ResourceCode; unarchive: "OFFICE_UNARCHIVE" | "LEGAL_ENTITY_UNARCHIVE" }> = {
  offices: { href: "/settings/general/offices", api: "offices", resource: "ORG.OFFICE", unarchive: "OFFICE_UNARCHIVE" },
  legalEntities: { href: "/settings/general/legal-entities", api: "legal-entities", resource: "ORG.LEGAL_ENTITY", unarchive: "LEGAL_ENTITY_UNARCHIVE" },
};

export const maySee = (access: EffectiveAccess | undefined | null, kind: PlaceKind) =>
  canAccess({ access, resource: PLACES[kind].resource, action: "VIEW" });
