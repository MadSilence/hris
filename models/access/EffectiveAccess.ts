import { AccessAction } from "./AccessAction";
import { AccessScope } from "./AccessScope";
import { ResourceCode } from "./ResourceCode";

// Scopes granted per action for a single resource.
export type ResourceAccess = Partial<Record<AccessAction, AccessScope[]>>;

// Per-field access, merged across all of the user's roles (max level wins).
// A field missing from the map means no access. Non-configurable system fields are
// sent as "EDIT", so the single rule "not in the map → hide" holds without special cases.
export type FieldAccessGrant = "VIEW" | "EDIT";

// Effective access for the current user (GET /me/access). A system owner comes back with EMPTY maps and
// `systemOwner: true`; read as "no access" that would lock them out of the UI, so check isSystemOwner first.
export type EffectiveAccess = {
  systemOwner: boolean;
  // Holds the company's mandatory Admin role. Grants nothing by itself — a screen pairs it with a
  // permission, as the backend does (`MfaPolicy`): see `mayChangeSecuritySettings`.
  admin: boolean;
  // Somebody reports to the reader — the same people who hold Manager. Offers "my people" views; grants nothing.
  hasReports?: boolean;
  permissions: Partial<Record<ResourceCode, ResourceAccess>>;
  fields: Record<string, FieldAccessGrant>;
  moduleSummary: Partial<Record<ResourceCode, AccessAction>>;
  accessHash: string;
};

export type MeAccessDTO = EffectiveAccess;

// Legacy marker kept as a fallback for responses issued before `systemOwner` was added.
export const SYSTEM_OWNER_ACCESS_HASH = "system-owner";

export function isSystemOwner(access: EffectiveAccess | null | undefined): boolean {
  if (!access) return false;
  return access.systemOwner === true || access.accessHash === SYSTEM_OWNER_ACCESS_HASH;
}

export function isAdmin(access: EffectiveAccess | null | undefined): boolean {
  return access?.admin === true;
}

export function hasReports(access: EffectiveAccess | null | undefined): boolean {
  return access?.hasReports === true;
}
