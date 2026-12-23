import type { Role } from "@/models/role/Role";
import { mandatoryKind, type MandatoryKind } from "@/models/role/roleTraits";

const FIRST: readonly MandatoryKind[] = ["systemOwner", "admin", "manager", "teamLead", "default"];

/** The five roles every company has, then its own by name. */
export const rolesInOrder = (roles: readonly Role[]): Role[] => {
  const place = (role: Role) => {
    const kind = mandatoryKind(role);
    return kind ? FIRST.indexOf(kind) : FIRST.length;
  };
  return [...roles].sort((a, b) => place(a) - place(b) || a.name.localeCompare(b.name));
};
