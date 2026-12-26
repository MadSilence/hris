// Frontend mirror of the backend `Action` enum: same values and order. Prefixed `AccessAction` on purpose — bare
// `Action` would collide with "server action"; do not rename to match the backend.
//
// BLOCK is offered by PEOPLE.PROFILE alone. It must be listed here: `buildRolePermissionsPayload` walks
// ACCESS_ACTION_RANK, so a missing action is silently dropped from a role's saved grants.
export const ACCESS_ACTIONS = ["VIEW", "EDIT", "MANAGE", "BLOCK"] as const;

export type AccessAction = (typeof ACCESS_ACTIONS)[number];

// For a stable order on screen and the strongest granted action. VIEW, EDIT and MANAGE are levels, each covering the
// ones below; BLOCK only sorts last, it covers nothing.
export const ACCESS_ACTION_RANK: Record<AccessAction, number> = {
  VIEW: 1,
  EDIT: 2,
  MANAGE: 3,
  BLOCK: 4,
};
