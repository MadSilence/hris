// Frontend mirror of the backend `Action` enum: same values and order. Prefixed `AccessAction` on purpose — bare
// `Action` would collide with "server action"; do not rename to match the backend.
//
// BLOCK is offered by PEOPLE.PROFILE alone. It must be listed here: `buildRolePermissionsPayload` walks
// ACCESS_ACTION_RANK, so a missing action is silently dropped from a role's saved grants.
export const ACCESS_ACTIONS = ["VIEW", "EDIT", "MANAGE", "BLOCK"] as const;

export type AccessAction = (typeof ACCESS_ACTIONS)[number];

// Ordering only — it does NOT imply that a higher action grants a lower one (see canAccess).
// Used to render actions in a stable order and to pick the strongest granted action.
export const ACCESS_ACTION_RANK: Record<AccessAction, number> = {
  VIEW: 1,
  EDIT: 2,
  MANAGE: 3,
  BLOCK: 4,
};
