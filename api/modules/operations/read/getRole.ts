import { mandatoryKind } from "@/models/role/roleTraits";
import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService/hrisApiRolesService";
import { hrisUserRolesService } from "@/api/modules/roles/services/hrisUserRolesService/hrisUserRolesService";
import { displayName } from "@/models/user/personName";
import { cut, LIST_LIMIT, type Operation } from "../operation";
import { LEVEL_WORDS } from "./roleGrants";

type Args = { roleId?: string };

/** The company's roles, or one of them whole: its rights, its field access and who holds it. */
export const getRole: Operation<Args> = {
  name: "get_role",
  description:
    "Without roleId, lists the company's roles with how many people hold each. With roleId, reads that role: what it may do on each area and over whom, which fields it shows or edits, and who holds it." + LEVEL_WORDS,
  kind: "read",
  doors: ["panel", "mcp"],
  inputSchema: {
    type: "object",
    properties: { roleId: { type: "string", format: "uuid" } },
    additionalProperties: false,
  },
  handler: async ({ roleId }) => {
    const roles = await hrisApiRolesService.getRoles(true);
    if (!roleId) {
      return {
        roles: cut(roles.map((r) => ({
          id: r.id, name: r.name, holders: r.userCount ?? null, archived: r.archived,
          mandatory: mandatoryKind(r),
        }))),
      };
    }
    const role = roles.find((r) => r.id === roleId);
    if (!role) return { error: { code: "NOT_FOUND", message: "There is no such role." } };
    const [permissions, fieldAccess, holders] = await Promise.all([
      hrisApiRolesService.getRolePermissions(roleId),
      hrisApiRolesService.getRoleFieldAccess(roleId),
      hrisUserRolesService.getRoleUsers(roleId, { limit: LIST_LIMIT }),
    ]);
    return {
      id: role.id,
      name: role.name,
      description: role.description ?? null,
      archived: role.archived,
      rights: permissions.permissions.map((p) => ({ area: p.resourceCode, action: p.action, over: p.scopes })),
      fields: fieldAccess.fields.map((f) => ({ field: f.fieldId, view: f.viewScopes, ask: f.askScopes ?? [], edit: f.editScopes, manage: f.manageScopes })),
      holders: cut(
        holders.items.map((u) => ({ id: u.id, name: displayName(u) || u.email })),
        role.userCount ?? holders.items.length,
      ),
    };
  },
};
