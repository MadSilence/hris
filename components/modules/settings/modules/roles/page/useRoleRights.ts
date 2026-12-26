import { useCanAccess } from "@/components/auth/useAccess";
import { useAccess } from "@/components/auth/useAccess";
import { isSystemOwner } from "@/models/access";
import type { Role } from "@/models/role/Role";
import { whyNotByHand } from "@/models/role/roleTraits";

/** What the reader may do with a role and the people who have it. */
export const useRoleRights = () => {
  const mayEdit = useCanAccess("ROLES.ROLE", "EDIT");
  const managesProfiles = useCanAccess("PEOPLE.PROFILE", "MANAGE");
  const readerIsOwner = isSystemOwner(useAccess().access);
  return {
    mayAdd: mayEdit,
    mayExport: mayEdit,
    mayGivePeople: managesProfiles,
    mayChange: (role: Role) => mayEdit && !role.locked,
    mayGive: (role: Role) => managesProfiles && role.givable !== false && whyNotByHand(role, { readerIsOwner, held: false }) === null,
    mayTake: (role: Role) => managesProfiles && whyNotByHand(role, { readerIsOwner, held: true }) === null,
  };
};
