/** What keeps a reader who manages roles from changing one of them. */
export type RoleLock = "SYSTEM_OWNER" | "HELD_BY_YOU" | "BEYOND_YOURS";

export type Role = {
  id: string;
  name: string;
  description?: string;
  systemOwner: boolean;
  // Auto-assigned base role: always present on a user, cannot be removed, permissions editable.
  isDefault: boolean;
  // The mandatory Admin role: cannot be renamed, archived or deleted; its rights stay editable.
  isAdmin: boolean;
  // The mandatory Manager role: held by whoever has reports, given and taken by the reporting line, never by hand.
  isManager: boolean;
  // The mandatory Team lead role: held by whoever is the lead of an active team, never by hand.
  isTeamLead: boolean;
  // Hidden from new assignments; archiving took it from its holders, and restoring does not give it back.
  archived: boolean;
  archivedAt?: string | null;
  archivedByName?: string | null;
  // Holders; undefined when GET /roles omits it.
  userCount?: number;
  createdAt: string;
  updatedAt: string;
  /** Sent back by the edit form; a stale one is refused with E00409. */
  version?: number;
  /** Why the reader may not change this role; null when they may. */
  locked?: RoleLock | null;
  /** Whether the reader may give it to people; it would be more than they have themselves. */
  givable?: boolean;
}
