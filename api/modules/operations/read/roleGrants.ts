import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService/hrisApiRolesService";
import { RESOURCE_DEFINITIONS } from "@/models/access/resourceRegistry";
import { ACCESS_ACTIONS } from "@/models/access/AccessAction";
import type { AccessScope } from "@/models/access/AccessScope";
import type { Role } from "@/models/role/Role";

/** What a question about access names: an area of the product, or one people field. */
export type AccessSubject = { area?: string; field?: string; action?: string };

// The areas the registry describes, which is what a role can be granted on.
const AREAS = Object.keys(RESOURCE_DEFINITIONS).sort();

export const subjectSchema = {
  area: { type: "string", description: "An area of the product, by its code.", enum: AREAS },
  field: { type: "string", description: "A people field, by its key from list_people_fields (sys:salary, attr:…)." },
  action: { type: "string", enum: [...ACCESS_ACTIONS], description: "Only this action; all of them when left out." },
} as const;

export type Grant = { action: string; over: string[] };

/** One role's grants on the subject — its rights on an area, or its view, edit and manage of a field. */
export const grantsOf = async (role: Role, subject: AccessSubject): Promise<Grant[]> => {
  if (subject.area) {
    const { permissions } = await hrisApiRolesService.getRolePermissions(role.id);
    return permissions
      .filter((grant) => grant.resourceCode === subject.area && (!subject.action || grant.action === subject.action))
      .filter((grant) => grant.scopes.length > 0)
      .map((grant) => ({ action: grant.action, over: grant.scopes }));
  }
  const { fields } = await hrisApiRolesService.getRoleFieldAccess(role.id);
  const row = fields.find((field) => field.fieldId === subject.field);
  if (!row) return [];
  const all: Grant[] = [
    { action: "VIEW", over: row.viewScopes },
    { action: "ASK", over: row.askScopes ?? [] },
    { action: "EDIT", over: row.editScopes },
    { action: "MANAGE", over: row.manageScopes },
  ];
  return all.filter((grant) => grant.over.length > 0 && (!subject.action || grant.action === subject.action));
};

export const subjectProblem = (subject: AccessSubject): string | null =>
  !subject.area === !subject.field ? "Name either an area or a field, not both and not neither." : null;

/** Roles that grant the subject, the System Owner apart: it may do everything and is said so once. */
export const rolesGranting = async (roles: Role[], subject: AccessSubject) => {
  const live = roles.filter((r) => !r.archived && !r.systemOwner);
  const graded = await Promise.all(live.map(async (role) => ({ role, grants: await grantsOf(role, subject) })));
  return graded.filter((g) => g.grants.length > 0);
};

/** Added to every operation that answers with rights: the page shows levels in words, never the codes. */
export const LEVEL_WORDS =
  " Say a level the way Roles and access shows it: VIEW is Sees; ASK, of a people field only, is Asks to change: the person's change of their own is written once an admin approves it; EDIT is Changes (Writes for notes, news and the handbook, Requests for time off, Logs time for attendance, Starts for processes, Runs for reviews, Sends for forms, Creates for reports); MANAGE is Manages. Of documents, notes, forms, reviews, processes, reports, news and handbook pages, EDIT changes only what the person made themselves and MANAGE anybody's.";

/** Scopes, read aloud: the model says "everybody below them", not ALL_REPORTS. */
const SCOPE_WORDS: Record<AccessScope, string> = {
  SELF: "their own record",
  DIRECT_REPORTS: "their direct reports",
  ALL_REPORTS: "everybody below them",
  COMPANY: "everybody in the company",
  MY_DEPARTMENT: "their department",
  MY_DEPARTMENT_SUBTREE: "their department and those under it",
  MY_TEAM: "their team",
  LED_TEAMS: "the people of the teams they lead",
  MY_OFFICE: "their office",
  MY_LEGAL_ENTITY: "their legal entity",
  CUSTOM: "the people its conditions name",
};

export const spoken = (grant: Grant) => ({
  action: grant.action,
  over: grant.over.map((scope) => SCOPE_WORDS[scope as AccessScope] ?? scope),
});
