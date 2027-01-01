import { canAccess, type AccessCheck } from "./canAccess";
import type { EffectiveAccess } from "./EffectiveAccess";

/** A right, or several that are needed together. */
export type Grant = AccessCheck | AccessCheck[];

/** The rights of the kinds of import: whoever may run one finds the page. */
export const IMPORT_GRANTS: AccessCheck[] = [
  { resource: "PEOPLE.PROFILE", action: "MANAGE", scope: "COMPANY" },
  { resource: "ORG.DEPARTMENT", action: "EDIT" },
  { resource: "ORG.TEAM", action: "EDIT" },
  { resource: "PEOPLE.TIME_OFF", action: "MANAGE", scope: "COMPANY" },
];

/**
 * Who is offered the export: one entry is one part of the file, and a part of two places needs the right to both. The server lets a narrower scope make a file of its own people too; a page of company
 * files is not offered to them.
 */
export const EXPORT_GRANTS: Grant[] = [
  { resource: "PEOPLE.PROFILE", action: "EDIT", scope: "COMPANY" },
  [{ resource: "ORG.DEPARTMENT", action: "EDIT" }, { resource: "ORG.TEAM", action: "EDIT" }],
  [{ resource: "ORG.OFFICE", action: "EDIT" }, { resource: "ORG.LEGAL_ENTITY", action: "EDIT" }],
  { resource: "JOBS.FAMILY", action: "EDIT" },
  { resource: "PEOPLE.TIME_OFF_POLICIES", action: "EDIT" },
  { resource: "PEOPLE.TIME_OFF", action: "MANAGE", scope: "COMPANY" },
  { resource: "PEOPLE.ATTENDANCE", action: "MANAGE", scope: "COMPANY" },
  { resource: "ROLES.ROLE", action: "EDIT" },
];

/** @param attendanceOn whether the company tracks attendance: without it there is none to manage */
export const holdsAny = (access: EffectiveAccess | null | undefined, grants: Grant[], attendanceOn = true): boolean =>
  grants.some((grant) => [grant].flat().every((right) =>
    canAccess({ access, ...right }) && (attendanceOn || right.resource !== "PEOPLE.ATTENDANCE")));
