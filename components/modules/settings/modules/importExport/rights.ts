import { canAccess, type AccessCheck, type EffectiveAccess } from "@/models/access";

/** The rights of the kinds of import: whoever may run one finds the page. */
export const IMPORT_GRANTS: AccessCheck[] = [
  { resource: "PEOPLE.PROFILE", action: "MANAGE", scope: "COMPANY" },
  { resource: "ORG.DEPARTMENT", action: "EDIT" },
  { resource: "ORG.TEAM", action: "EDIT" },
  { resource: "PEOPLE.TIME_OFF", action: "MANAGE", scope: "COMPANY" },
];

/**
 * Who is offered the export. The server lets a narrower scope make a file of its own people too; a page of company
 * files is not offered to them.
 */
export const EXPORT_GRANTS: AccessCheck[] = [
  { resource: "PEOPLE.PROFILE", action: "EDIT", scope: "COMPANY" },
  { resource: "ORG.DEPARTMENT", action: "EDIT" },
  { resource: "ORG.LEGAL_ENTITY", action: "EDIT" },
  { resource: "JOBS.FAMILY", action: "EDIT" },
  { resource: "PEOPLE.TIME_OFF_POLICIES", action: "EDIT" },
  { resource: "PEOPLE.TIME_OFF", action: "MANAGE", scope: "COMPANY" },
  { resource: "PEOPLE.ATTENDANCE", action: "MANAGE", scope: "COMPANY" },
  { resource: "ROLES.ROLE", action: "EDIT" },
];

export const holdsAny = (access: EffectiveAccess | null | undefined, grants: AccessCheck[]): boolean =>
  grants.some((grant) => canAccess({ access, ...grant }));
