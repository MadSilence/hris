import {
  RolePermissionDTO,
  UpdateRolePermissionsRequest,
} from "@/api/modules/roles/dto/RolePermissionsDTO";
import type { Segment } from "@/models/segment/Segment";
import {
  ACCESS_ACTION_RANK,
  AccessAction,
  AccessScope,
  isSupportedPermission,
  GRANTABLE_RESOURCE_GROUPS,
  ResourceCode,
  type ResourceMessageKey,
} from "@/models/access";

// Editor state: which scopes are granted for every resource/action pair.
// An action that is absent, or present with an empty list, means "no access".
export type RolePermissionsDraft = Partial<
  Record<ResourceCode, Partial<Record<AccessAction, AccessScope[]>>>
>;

const RESOURCE_ORDER: ResourceCode[] = GRANTABLE_RESOURCE_GROUPS.flatMap((group) =>
  group.resources.map((resource) => resource.code),
);

const ACTIONS_IN_ORDER = (Object.keys(ACCESS_ACTION_RANK) as AccessAction[]).sort(
  (a, b) => ACCESS_ACTION_RANK[a] - ACCESS_ACTION_RANK[b],
);

// Normalizes a scope selection: COMPANY is the widest scope and absorbs the narrower
// ones, so sending it alongside SELF/DIRECT_REPORTS is redundant.
export function normalizeScopes(scopes: AccessScope[]): AccessScope[] {
  const unique = Array.from(new Set(scopes));
  if (unique.includes("COMPANY")) return ["COMPANY"];

  return unique;
}

/** The filters that came back with the grants, in the shape the editor keeps them. */
export function scopeFiltersFromPermissions(permissions: RolePermissionDTO[]): RoleScopeFilters {
  const filters: RoleScopeFilters = {};

  for (const permission of permissions) {
    if (!permission.scopeFilters) continue;
    const resource = filters[permission.resourceCode] ?? {};
    resource[permission.action] = permission.scopeFilters;
    filters[permission.resourceCode] = resource;
  }

  return filters;
}

export function draftFromPermissions(permissions: RolePermissionDTO[]): RolePermissionsDraft {
  const draft: RolePermissionsDraft = {};

  for (const permission of permissions) {
    const resource = draft[permission.resourceCode] ?? {};
    resource[permission.action] = normalizeScopes(permission.scopes);
    draft[permission.resourceCode] = resource;
  }

  return draft;
}

/**
 * Filters behind CUSTOM grants, keyed the same way as the draft. Kept alongside rather than inside
 * it so every existing reader of the draft keeps working unchanged.
 */
export type RoleScopeFilters = Partial<
  Record<ResourceCode, Partial<Record<AccessAction, Segment>>>
>;

// Builds the PUT body. The backend replaces wholesale and matches actions literally (MANAGE does not imply
// EDIT/VIEW), so nothing is expanded or inferred. Unsupported combinations (422 RA00001–RA00003) and empty
// scope lists are dropped — an empty list sent as a row would let can() pass. It walks the draft's own
// resources as well as the catalogue's, so a resource newer than this UI is written back, not purged.
export function buildRolePermissionsPayload(
  draft: RolePermissionsDraft,
  scopeFilters?: RoleScopeFilters,
): RolePermissionDTO[] {
  const payload: RolePermissionDTO[] = [];

  const known = new Set<string>(RESOURCE_ORDER);
  const resourceCodes: ResourceCode[] = [
    ...RESOURCE_ORDER,
    ...(Object.keys(draft) as ResourceCode[]).filter((code) => !known.has(code)),
  ];

  // One row per resource/action pair at most — a duplicate pair is a 422 RA00004.
  for (const resourceCode of resourceCodes) {
    const actions = draft[resourceCode];
    if (!actions) continue;

    for (const action of ACTIONS_IN_ORDER) {
      // Unknown resources keep whatever the server sent: we have no local definition to
      // validate them against, and dropping them is exactly the bug this guards.
      const scopes = normalizeScopes(actions[action] ?? []).filter(
        (scope) => !known.has(resourceCode) || isSupportedPermission(resourceCode, action, scope),
      );

      if (scopes.length === 0) continue;

      // CUSTOM without filters is rejected (RA00006) and filters without CUSTOM too (RA00007), so
      // they are only ever sent together.
      const filters = scopes.includes("CUSTOM")
        ? scopeFilters?.[resourceCode]?.[action]
        : undefined;

      payload.push(
        filters && filters.filters.length > 0
          ? { resourceCode, action, scopes, scopeFilters: filters }
          : { resourceCode, action, scopes },
      );
    }
  }

  return payload;
}

/**
 * The whole PUT body: the rows above plus the role's `version` the matrix was loaded with
 * (`RolePermissionsDTO.version`). Somebody else's save in between bumps it and the backend answers
 * E00409 instead of letting this full replace wipe their grants.
 */
export function buildRolePermissionsBody(
  draft: RolePermissionsDraft,
  scopeFilters: RoleScopeFilters | undefined,
  version: number | undefined,
): UpdateRolePermissionsRequest {
  return { permissions: buildRolePermissionsPayload(draft, scopeFilters), version };
}

// A single cell of the matrix. The backend accepts any combination of SELF and
// DIRECT_REPORTS, so both the pair and each one alone need to be representable.
export const SCOPE_CHOICES = [
  "NONE",
  "SELF",
  "DIRECT_REPORTS",
  "SELF_AND_REPORTS",
  "ALL_REPORTS",
  // Derived from the actor's own record — one role serves every manager. Listed after the personal
  // ones and before COMPANY, roughly in order of how far they reach.
  "MY_TEAM",
  "MY_TEAM_SUBTREE",
  "MY_DEPARTMENT",
  "MY_DEPARTMENT_SUBTREE",
  "MY_OFFICE",
  "MY_LEGAL_ENTITY",
  "COMPANY",
  // Last: it is the escape hatch, and it needs a filter configured next to the cell.
  "CUSTOM",
] as const;

export type ScopeChoice = (typeof SCOPE_CHOICES)[number];

/** Catalogue keys (`settings` namespace) of the choices. */
export const SCOPE_CHOICE_LABEL_KEYS = {
  NONE: "roles.permissions.scope.none",
  SELF: "roles.permissions.scope.self",
  DIRECT_REPORTS: "roles.permissions.scope.directReports",
  SELF_AND_REPORTS: "roles.permissions.scope.selfAndReports",
  ALL_REPORTS: "roles.permissions.scope.allReports",
  MY_TEAM: "roles.permissions.scope.myTeam",
  MY_TEAM_SUBTREE: "roles.permissions.scope.myTeamSubtree",
  MY_DEPARTMENT: "roles.permissions.scope.myDepartment",
  MY_DEPARTMENT_SUBTREE: "roles.permissions.scope.myDepartmentSubtree",
  MY_OFFICE: "roles.permissions.scope.myOffice",
  MY_LEGAL_ENTITY: "roles.permissions.scope.myLegalEntity",
  COMPANY: "roles.permissions.scope.company",
  CUSTOM: "roles.permissions.scope.custom",
} as const satisfies Record<ScopeChoice, string>;

/** Catalogue keys (`settings` namespace) of the four actions, as column titles and in a grant's name. */
export const ACCESS_ACTION_LABEL_KEYS = {
  VIEW: "roles.permissions.action.view",
  EDIT: "roles.permissions.action.edit",
  MANAGE: "roles.permissions.action.manage",
  // Offered by People → Profiles only; every other row shows the cell as unsupported.
  BLOCK: "roles.permissions.action.block",
} as const satisfies Record<AccessAction, string>;

/** The one-to-one choices; SELF/DIRECT_REPORTS are the only pair the matrix combines. */
const DIRECT_CHOICES: ScopeChoice[] = [
  "ALL_REPORTS",
  "MY_TEAM",
  "MY_TEAM_SUBTREE",
  "MY_DEPARTMENT",
  "MY_DEPARTMENT_SUBTREE",
  "MY_OFFICE",
  "MY_LEGAL_ENTITY",
  "CUSTOM",
];

export function scopesToChoice(scopes: AccessScope[] | undefined): ScopeChoice {
  const normalized = normalizeScopes(scopes ?? []);

  if (normalized.includes("COMPANY")) return "COMPANY";

  const direct = DIRECT_CHOICES.find((choice) => normalized.includes(choice as AccessScope));
  if (direct) return direct;

  const hasSelf = normalized.includes("SELF");
  const hasReports = normalized.includes("DIRECT_REPORTS");

  if (hasSelf && hasReports) return "SELF_AND_REPORTS";
  if (hasReports) return "DIRECT_REPORTS";
  if (hasSelf) return "SELF";

  return "NONE";
}

export function choiceToScopes(choice: ScopeChoice): AccessScope[] {
  switch (choice) {
    case "COMPANY":
      return ["COMPANY"];
    case "SELF_AND_REPORTS":
      return ["SELF", "DIRECT_REPORTS"];
    case "DIRECT_REPORTS":
      return ["DIRECT_REPORTS"];
    case "SELF":
      return ["SELF"];
    case "NONE":
      return [];
    default:
      return [choice as AccessScope];
  }
}

// Which choices make sense for a resource: COMPANY-only resources get a plain
// on/off pair, personal-scope resources get the full ladder.
export function availableScopeChoices(resourceCode: ResourceCode, action: AccessAction): ScopeChoice[] {
  return SCOPE_CHOICES.filter(
    (choice) =>
      choice === "NONE" ||
      choiceToScopes(choice).every((scope) => isSupportedPermission(resourceCode, action, scope)),
  );
}

export type RolePermissionChange = {
  resourceCode: ResourceCode;
  resourceMessageKey: ResourceMessageKey;
  action: AccessAction;
  from: ScopeChoice;
  to: ScopeChoice;
};

// Lists every resource/action whose granted scope changed between two drafts — a custom scope whose conditions
// changed among them, or a review would read "no changes" over a save that sends some.
export function diffRolePermissions(
  before: RolePermissionsDraft,
  after: RolePermissionsDraft,
  beforeFilters?: RoleScopeFilters,
  afterFilters?: RoleScopeFilters,
): RolePermissionChange[] {
  const changes: RolePermissionChange[] = [];

  for (const group of GRANTABLE_RESOURCE_GROUPS) {
    for (const resource of group.resources) {
      for (const action of resource.supportedActions) {
        const from = scopesToChoice(before[resource.code]?.[action]);
        const to = scopesToChoice(after[resource.code]?.[action]);

        const conditionsChanged = from === "CUSTOM" && to === "CUSTOM"
          && JSON.stringify(beforeFilters?.[resource.code]?.[action] ?? null)
            !== JSON.stringify(afterFilters?.[resource.code]?.[action] ?? null);
        if (from !== to || conditionsChanged) {
          changes.push({
            resourceCode: resource.code,
            resourceMessageKey: resource.messageKey,
            action,
            from,
            to,
          });
        }
      }
    }
  }

  return changes;
}

// True when the role can reach a resource at all. A role holding only EDIT or MANAGE
// without VIEW passes no GET endpoint, which is almost never what the admin meant.
export function isMissingViewAccess(
  resourceCode: ResourceCode,
  actions: Partial<Record<AccessAction, AccessScope[]>> | undefined,
): boolean {
  if (!actions) return false;

  const hasView = (actions.VIEW ?? []).length > 0;
  const hasHigher = (actions.EDIT ?? []).length > 0 || (actions.MANAGE ?? []).length > 0;

  return hasHigher && !hasView && isSupportedPermission(resourceCode, "VIEW", "COMPANY");
}
