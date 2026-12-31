import { cookies } from "next/headers";
import { setSessionCookies } from "@/api/modules/auth/services/sessionCookies";
import { accessOf, givesProblem, gridChanges, whoKey, withGives, type GridGive } from "@/api/modules/roles/access/roleGrid";
import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService/hrisApiRolesService";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { permissionsOf, swapTeams, type AccessDraft } from "@/components/modules/settings/modules/roles/grid/draft";
import { canAccess } from "@/models/access";
import { phrase, type Words } from "@/models/proposals/proposalWords";
import type { Role, RoleLock } from "@/models/role/Role";
import type { ProposalPreview } from "../dto";
import type { ProposalKind } from "./proposalKind";

/** What a role gives, changed box by box: everything not named stays as it is. */
export type RoleAccessArgs = { roleId: string; gives: GridGive[] };

const LOCKED: Record<RoleLock, string> = {
  SYSTEM_OWNER: "The System owner can do everything, and that can't be changed.",
  HELD_BY_YOU: "The person has this role themselves, so they can't change it. Somebody else who manages roles can.",
  BEYOND_YOURS: "This role can do more than the person asking, so they can't change it.",
};

const refused = (blocked: string): ProposalPreview => ({ title: "", changes: [], fingerprint: "", blocked });

const read = async (role: Role, roles: readonly Role[]) => {
  const everyone = role.isDefault ? undefined : roles.find((one) => one.isDefault);
  const [grants, base] = await Promise.all([
    hrisApiRolesService.getRolePermissions(role.id),
    everyone ? hrisApiRolesService.getRolePermissions(everyone.id) : null,
  ]);
  return { grants, saved: accessOf(role, grants.permissions), base: accessOf(role, base?.permissions ?? []) };
};

const rowsOf = (role: Role, draft: AccessDraft) => (role.isTeamLead ? swapTeams(permissionsOf(draft)) : permissionsOf(draft));

/** A role's rights changed through the same full save as its own page. */
export const roleAccessKind: ProposalKind<RoleAccessArgs> = {
  operation: "propose_role_access",
  preview: async ({ roleId, gives }) => {
    const problem = givesProblem(gives);
    if (problem) return refused(problem);
    const [roles, access] = await Promise.all([hrisApiRolesService.getRoles(true), hrisApiUsersService.getOwnAccess()]);
    const role = roles.find((one) => one.id === roleId);
    if (!role) return refused("There is no such role: take its id from get_role.");
    if (!canAccess({ access, resource: "ROLES.ROLE", action: "EDIT" })) return refused("The person may not change what roles give.");
    if (role.locked) return refused(LOCKED[role.locked]);
    if (role.archived) return refused("This role is archived: it gives nothing until it is unarchived.");
    const { grants, saved, base } = await read(role, roles);
    const changes = gridChanges(saved, withGives(saved, base, gives), base);
    if (changes.length === 0) {
      return refused("Nothing would change: people with this role already have this, or everyone has it by the All employees role.");
    }
    const side = ({ who, level }: (typeof changes)[number]["from"]): Words =>
      level === "none"
        ? phrase("value.noAccess", { none: { role: "levels.none" } })
        : phrase("value.access", { level: { role: `levels.${level}` }, whose: { role: `columns.${whoKey(who, role)}` } });
    return {
      title: phrase("title.roleAccess", { role: role.name }),
      changes: changes.map(({ thing, from, to }) => ({
        name: phrase("row.access", { what: { role: `rows.${thing}.label` } }),
        from: side(from),
        to: side(to),
      })),
      notes: [{ about: "people", text: phrase("note.roleHeldBy", { count: role.userCount ?? 0 }) }],
      fingerprint: JSON.stringify({ role: role.id, version: grants.version ?? null, grants: permissionsOf(saved), base: permissionsOf(base) }),
    };
  },
  apply: async ({ roleId, gives }) => {
    const roles = await hrisApiRolesService.getRoles(true);
    const role = roles.find((one) => one.id === roleId);
    if (!role) throw new Error("The role is gone.");
    const { grants, saved, base } = await read(role, roles);
    const { accessToken } = await hrisApiRolesService.updateRolePermissions(role.id, {
      permissions: rowsOf(role, withGives(saved, base, gives)),
      version: grants.version,
    });
    // The save signs the saver's access anew: without the new token their next request is refused.
    setSessionCookies({ cookies: await cookies() }, { accessToken });
    return null;
  },
};
