import type { Role } from "@/models/role/Role";

type RoleFlags = Pick<Role, "systemOwner" | "isDefault" | "isAdmin" | "isManager" | "archived">;

/** The four roles every company has. None of them is renamed, archived or deleted. */
export type MandatoryKind = "systemOwner" | "admin" | "manager" | "default";

export const mandatoryKind = (role: RoleFlags): MandatoryKind | null =>
  role.systemOwner ? "systemOwner" : role.isAdmin ? "admin" : role.isManager ? "manager" : role.isDefault ? "default" : null;

/** Why a reader may not give or take this role by hand; null when they may. The backend asks the same. */
export type NotByHand = "default" | "manager" | "owner" | "archived";

export const whyNotByHand = (
  role: RoleFlags,
  { readerIsOwner, held }: { readerIsOwner: boolean; held: boolean },
): NotByHand | null => {
  // Everybody holds the default role; Manager follows the reporting line.
  if (role.isDefault) return "default";
  if (role.isManager) return "manager";
  // Only an owner makes or unmakes an owner.
  if (role.systemOwner && !readerIsOwner) return "owner";
  // An archived role is taken off, never given.
  if (role.archived && !held) return "archived";
  return null;
};
