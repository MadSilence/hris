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
  // Soft-disabled: keeps its assignments but grants nothing until restored.
  archived: boolean;
  archivedAt?: string | null;
  // Users assigned; undefined when GET /roles omits it (rendered as "—").
  userCount?: number;
  createdAt: string;
  updatedAt: string;
  /** Sent back by the edit form; a stale one is refused with E00409. */
  version?: number;
}
