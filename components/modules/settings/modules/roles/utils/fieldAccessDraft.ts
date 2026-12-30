import type {
  RoleFieldAccessRowDTO,
  UpdateRoleFieldAccessRequest,
} from "@/api/modules/roles/dto/RoleFieldAccessDTO";
import type { FieldDTO } from "@/models/user/fields";

// Columns of the editor: on whose records the access applies.
export const FIELD_SCOPES = ["SELF", "DIRECT_REPORTS", "ALL_REPORTS", "COMPANY"] as const;
export type FieldScope = (typeof FIELD_SCOPES)[number];

// Dropdown options in each scope column.
export const FIELD_ACTIONS = ["NONE", "VIEW", "ASK", "EDIT", "MANAGE"] as const;
export type FieldActionLevel = (typeof FIELD_ACTIONS)[number];

// Per field: the action level chosen at each scope.
export type FieldAccessCell = Record<FieldScope, FieldActionLevel>;
export const EMPTY_CELL: FieldAccessCell = { SELF: "NONE", DIRECT_REPORTS: "NONE", ALL_REPORTS: "NONE", COMPANY: "NONE" };

export const ACTION_ORDER: Record<FieldActionLevel, number> = { NONE: 0, VIEW: 1, ASK: 2, EDIT: 3, MANAGE: 4 };

// Keyed by field id ("sys:first_name", "attr:<uuid>").
export type FieldAccessDraft = Record<string, FieldAccessCell>;

const emptyCell = (): FieldAccessCell => ({ ...EMPTY_CELL });

/** Everybody sees a legal name, so a role says one thing about it: what its people do with their own. The grid has one row for both. */
export const LEGAL_NAME = ["sys:first_name", "sys:last_name"] as const;
export const isLegalName = (fieldId: string) => (LEGAL_NAME as readonly string[]).includes(fieldId);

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
    if (row.askScopes?.includes("SELF")) cell.SELF = "ASK";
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
    if (field.configurable === false && !isLegalName(field.id)) continue;
    if (seen.has(field.id)) continue;

    const cell = draft[field.id] ?? EMPTY_CELL;
    const viewScopes: string[] = [];
    const editScopes: string[] = [];
    const manageScopes: string[] = [];
    const askScopes: string[] = [];
    const hidden = kept[field.id];
    if (hidden) {
      viewScopes.push(...hidden.view);
      editScopes.push(...hidden.edit);
      manageScopes.push(...hidden.manage);
    }
    for (const scope of FIELD_SCOPES) {
      switch (cell[scope]) {
        case "VIEW": viewScopes.push(scope); break;
        case "ASK": askScopes.push(scope); break;
        case "EDIT": editScopes.push(scope); break;
        case "MANAGE": manageScopes.push(scope); break;
      }
    }
    if (!viewScopes.length && !editScopes.length && !manageScopes.length && !askScopes.length) continue;

    seen.add(field.id);
    payload.push({ fieldId: field.id, viewScopes, editScopes, manageScopes, askScopes });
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

