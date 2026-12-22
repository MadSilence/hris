import type { NotByHand } from "@/models/role/roleTraits";

/** Why a role's box or button is locked, in the `settings` catalogue. */
export const LOCK_MESSAGE = {
  default: "roles.assign.lockDefault",
  manager: "roles.assign.lockManager",
  owner: "roles.assign.lockOwner",
  archived: "roles.assign.lockArchived",
} as const satisfies Record<NotByHand, string>;
