import type {
  RoleFieldAccessRowDTO,
  UpdateRoleFieldAccessRequest,
} from "@/api/modules/roles/dto/RoleFieldAccessDTO";
import type { FieldDTO } from "@/models/user/fields";

// Columns of the editor: on whose records the access applies.
export const FIELD_SCOPES = ["SELF", "DIRECT_REPORTS", "ALL_REPORTS", "COMPANY"] as const;
export type FieldScope = (typeof FIELD_SCOPES)[number];
/** Catalogue keys (`settings` namespace) of the column titles. */
export const FIELD_SCOPE_LABEL_KEYS = {
  SELF: "roles.fieldAccess.scope.self",
  DIRECT_REPORTS: "roles.fieldAccess.scope.directReports",
  ALL_REPORTS: "roles.fieldAccess.scope.allReports",
  COMPANY: "roles.fieldAccess.scope.company",
} as const satisfies Record<FieldScope, string>;

// Dropdown options in each scope column.
export const FIELD_ACTIONS = ["NONE", "VIEW", "EDIT", "MANAGE"] as const;
export type FieldActionLevel = (typeof FIELD_ACTIONS)[number];
/** Catalogue keys (`settings` namespace) of the levels. */
export const FIELD_ACTION_LABEL_KEYS = {
  NONE: "roles.fieldAccess.level.none",
  VIEW: "roles.fieldAccess.level.view",
  EDIT: "roles.fieldAccess.level.edit",
  MANAGE: "roles.fieldAccess.level.manage",
} as const satisfies Record<FieldActionLevel, string>;

// Per field: the action level chosen at each scope.
export type FieldAccessCell = Record<FieldScope, FieldActionLevel>;
export const EMPTY_CELL: FieldAccessCell = { SELF: "NONE", DIRECT_REPORTS: "NONE", ALL_REPORTS: "NONE", COMPANY: "NONE" };

export const ACTION_ORDER: Record<FieldActionLevel, number> = { NONE: 0, VIEW: 1, EDIT: 2, MANAGE: 3 };

// A wider scope's level is a floor for the narrower ones it contains: Whole company for all, Everybody
// below for Direct reports. The reverse doesn't hold (Own = Manage leaves Whole company free, even None).
export function enforceHierarchy(cell: FieldAccessCell): FieldAccessCell {
  const atLeast = (level: FieldActionLevel, floor: FieldActionLevel): FieldActionLevel =>
    ACTION_ORDER[level] < ACTION_ORDER[floor] ? floor : level;
  const allReports = atLeast(cell.ALL_REPORTS, cell.COMPANY);
  return {
    COMPANY: cell.COMPANY,
    ALL_REPORTS: allReports,
    DIRECT_REPORTS: atLeast(cell.DIRECT_REPORTS, allReports),
    SELF: atLeast(cell.SELF, cell.COMPANY),
  };
}

// Keyed by field id ("sys:first_name", "attr:<uuid>").
export type FieldAccessDraft = Record<string, FieldAccessCell>;

const emptyCell = (): FieldAccessCell => ({ ...EMPTY_CELL });

/** Scopes a row carries that the editor has no column for (a department, say, set by a template): kept as they are. */
export type KeptScopes = Record<string, { view: string[]; edit: string[]; manage: string[] }>;

const shown = (scope: string) => (FIELD_SCOPES as readonly string[]).includes(scope);

export function keptFromRows(rows: RoleFieldAccessRowDTO[] | undefined): KeptScopes {
  const kept: KeptScopes = {};
  for (const row of rows ?? []) {
    const view = (row.viewScopes ?? []).filter((scope) => !shown(scope));
    const edit = (row.editScopes ?? []).filter((scope) => !shown(scope));
    const manage = (row.manageScopes ?? []).filter((scope) => !shown(scope));
    if (view.length || edit.length || manage.length) kept[row.fieldId] = { view, edit, manage };
  }
  return kept;
}

export function draftFromRows(rows: RoleFieldAccessRowDTO[] | undefined): FieldAccessDraft {
  const draft: FieldAccessDraft = {};
  for (const row of rows ?? []) {
    const cell = emptyCell();
    for (const scope of row.viewScopes ?? []) if (scope in cell) cell[scope as FieldScope] = "VIEW";
    for (const scope of row.editScopes ?? []) if (scope in cell) cell[scope as FieldScope] = "EDIT";
    for (const scope of row.manageScopes ?? []) if (scope in cell) cell[scope as FieldScope] = "MANAGE";
    draft[row.fieldId] = cell;
  }
  return draft;
}

// Builds the PUT body. Groups each field's scopes by the action chosen at that scope.
// Fields with no access at all are dropped; non-configurable fields are never sent.
export function buildFieldAccessPayload(
  draft: FieldAccessDraft,
  fields: FieldDTO[] | undefined,
  kept: KeptScopes = {},
): RoleFieldAccessRowDTO[] {
  const payload: RoleFieldAccessRowDTO[] = [];
  const seen = new Set<string>();

  for (const field of fields ?? []) {
    if (field.configurable === false) continue;
    if (seen.has(field.id)) continue;

    const cell = draft[field.id] ?? EMPTY_CELL;
    const viewScopes: string[] = [];
    const editScopes: string[] = [];
    const manageScopes: string[] = [];
    const hidden = kept[field.id];
    if (hidden) {
      viewScopes.push(...hidden.view);
      editScopes.push(...hidden.edit);
      manageScopes.push(...hidden.manage);
    }
    for (const scope of FIELD_SCOPES) {
      switch (cell[scope]) {
        case "VIEW": viewScopes.push(scope); break;
        case "EDIT": editScopes.push(scope); break;
        case "MANAGE": manageScopes.push(scope); break;
      }
    }
    if (!viewScopes.length && !editScopes.length && !manageScopes.length) continue;

    seen.add(field.id);
    payload.push({ fieldId: field.id, viewScopes, editScopes, manageScopes });
  }

  return payload;
}

/**
 * The whole PUT body: the rows above plus the role's `version` the matrix was loaded with
 * (`RoleFieldAccessDTO.version`), so a save over somebody else's is refused (E00409), not applied.
 */
export function buildFieldAccessBody(
  draft: FieldAccessDraft,
  fields: FieldDTO[] | undefined,
  version: number | undefined,
  kept: KeptScopes = {},
): UpdateRoleFieldAccessRequest {
  return { fields: buildFieldAccessPayload(draft, fields, kept), version };
}

// One entry per changed (field, scope).
export type FieldAccessChange = {
  key: string;
  fieldId: string;
  fieldLabel: string;
  scope: FieldScope;
  from: FieldActionLevel;
  to: FieldActionLevel;
};

export function diffFieldAccess(
  before: FieldAccessDraft,
  after: FieldAccessDraft,
  fields: FieldDTO[] | undefined,
): FieldAccessChange[] {
  const changes: FieldAccessChange[] = [];

  for (const field of fields ?? []) {
    if (field.configurable === false) continue;

    const was = before[field.id] ?? EMPTY_CELL;
    const now = after[field.id] ?? EMPTY_CELL;
    const label = field.label ?? field.key;

    for (const scope of FIELD_SCOPES) {
      if (was[scope] !== now[scope]) {
        changes.push({
          key: `${field.id}:${scope}`,
          fieldId: field.id,
          fieldLabel: label,
          scope,
          from: was[scope],
          to: now[scope],
        });
      }
    }
  }

  return changes;
}
