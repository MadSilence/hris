import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService/hrisApiRolesService";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { GRID_ROWS } from "@/components/modules/settings/modules/roles/grid/rows";
import { catalogueFor } from "@/i18n/catalogue";
import { RESOURCE_DEFINITIONS } from "@/models/access/resourceRegistry";
import { ACCESS_ACTIONS } from "@/models/access/AccessAction";
import type { AccessScope } from "@/models/access/AccessScope";
import type { ResourceCode } from "@/models/access/ResourceCode";
import type { Role } from "@/models/role/Role";
import { ifAllowed, NOT_VISIBLE } from "../operation";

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

type FieldAccessRow = Awaited<ReturnType<typeof hrisApiRolesService.getRoleFieldAccess>>["fields"][number];

/** What a role gives on one profile field. */
export const fieldGrants = (row: FieldAccessRow): Grant[] =>
  [
    { action: "VIEW", over: row.viewScopes },
    { action: "ASK", over: row.askScopes ?? [] },
    { action: "EDIT", over: row.editScopes },
    { action: "MANAGE", over: row.manageScopes },
  ].filter((grant) => grant.over.length > 0);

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
  return row ? fieldGrants(row).filter((grant) => !subject.action || grant.action === subject.action) : [];
};

export const subjectProblem = (subject: AccessSubject): string | null =>
  !subject.area === !subject.field ? "Name either an area or a field, not both and not neither." : null;

/** Roles that grant the subject, the System owner apart: it may do everything and is said so once. */
export const rolesGranting = async (roles: Role[], subject: AccessSubject) => {
  const live = roles.filter((r) => !r.archived && !r.systemOwner);
  const graded = await Promise.all(live.map(async (role) => ({ role, grants: await grantsOf(role, subject) })));
  return graded.filter((g) => g.grants.length > 0);
};

/** Added to every operation that answers with rights. */
export const LEVEL_WORDS =
  " Things and levels come in the words of the Roles and access page: say them as they are, and never a code of an area or an action. A level holds the ones under it. Asks to change, of a profile field only, is the person's change of their own, written once an admin approves it. Of documents, notes, forms, reviews, processes, reports, news and handbook pages, the level under Manages changes only what the person made themselves.";

const ACTION_WORDS: Record<string, string> = {
  VIEW: "Sees", ASK: "Asks to change", EDIT: "Changes", MANAGE: "Manages", BLOCK: "Blocks and resets passwords",
};

const rowOf = (area: string, action?: string) =>
  GRID_ROWS.find((row) => [...row.levels, ...(row.own ?? [])].some((level) =>
    level.grants.some(([code, does]) => code === area && (!action || does === action))));

/** What the page calls one right on an area, or on a profile field. */
const levelWord = (action: string, area?: string): string => {
  const level = area && rowOf(area, action)?.levels.find((one) => one.grants.some(([code, does]) => code === area && does === action));
  return level ? catalogueFor("en").roles.levels[level.id] : ACTION_WORDS[action] ?? action;
};

/** The name of what was asked about, as the page shows it. */
export const subjectName = async ({ area, field }: AccessSubject): Promise<string> => {
  if (area) {
    const row = rowOf(area);
    return row ? catalogueFor("en").roles.rows[row.id].label : catalogueFor("en").access.resources[RESOURCE_DEFINITIONS[area as ResourceCode].messageKey].label;
  }
  const fields = await ifAllowed(() => hrisApiUsersService.getFields());
  return (fields === NOT_VISIBLE ? [] : fields).find((one) => one.id === field)?.label ?? "that field";
};

/** What everyone has of the subject whatever their roles say, so an answer never tells a person they have nothing. */
export const ownToo = ({ area, field }: AccessSubject): { everyone?: string } => {
  if (area === "PEOPLE.SALARY" || field === "sys:salary") {
    return { everyone: "Everyone sees their own pay on their own profile, without any role. What is asked here is other people's pay and the company Salary page: keep the two apart." };
  }
  return area && rowOf(area)?.ownForEveryone ? { everyone: "Everyone sees their own, without any role." } : {};
};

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

export const spoken = (grant: Grant, area?: string) => ({
  level: levelWord(grant.action, area),
  over: grant.over.map((scope) => SCOPE_WORDS[scope as AccessScope] ?? scope),
});
