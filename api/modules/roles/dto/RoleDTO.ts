import type { RoleLock } from "@/models/role/Role";

export type RoleDTO = {
  id: string;
  name: string;
  description?: string;
  systemOwner: boolean;
  isDefault: boolean;
  /** The mandatory Admin role: found by this flag, never by its name. */
  isAdmin: boolean;
  /** The mandatory Manager role: held by whoever has reports, given and taken by the reporting line only. */
  isManager: boolean;
  isTeamLead: boolean;
  archived: boolean;
  archivedAt?: string | null;
  archivedByName?: string | null;
  userCount?: number;
  createdAt: string;
  updatedAt: string;
  /** Sent back by the edit form; a stale one is refused with E00409. */
  version?: number;
  /** Why the reader may not change this role; null when they may. */
  locked?: RoleLock | null;
  /** Whether the reader may give it to people; it would be more than they have themselves. */
  givable?: boolean;
};
