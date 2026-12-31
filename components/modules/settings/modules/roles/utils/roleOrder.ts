import type { Role } from "@/models/role/Role";
import { mandatoryKind, type MandatoryKind } from "@/models/role/roleTraits";
import { compareNames } from "@/lib/compareNames";

const FIRST: readonly MandatoryKind[] = ["systemOwner", "admin", "manager", "teamLead", "default"];

/** A person's roles: what they have without being given it, then what somebody gives them. */
const OF_A_PERSON: readonly MandatoryKind[] = ["default", "manager", "teamLead", "admin", "systemOwner"];

/** The five roles every company has, then its own by name. */
export const rolesInOrder = (roles: readonly Role[], ofPerson = false): Role[] => {
  const first = ofPerson ? OF_A_PERSON : FIRST;
  const place = (role: Role) => {
    const kind = mandatoryKind(role);
    return kind ? first.indexOf(kind) : first.length;
  };
  return [...roles].sort((a, b) => place(a) - place(b) || compareNames(a.name, b.name));
};
