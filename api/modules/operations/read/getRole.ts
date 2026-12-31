import { mandatoryKind } from "@/models/role/roleTraits";
import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService/hrisApiRolesService";
import { hrisUserRolesService } from "@/api/modules/roles/services/hrisUserRolesService/hrisUserRolesService";
import { displayName } from "@/models/user/personName";
import { cut, LIST_LIMIT, type Operation } from "../operation";
import { spokenAccess } from "@/api/modules/roles/access/roleGrid";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { LEVEL_WORDS, spoken } from "./roleGrants";

type Args = { roleId?: string };

/** The company's roles, or one of them whole: what it gives, the profile fields it shows and who has it. */
export const getRole = {
  name: "get_role",
  description:
    "Without roleId, lists the company's roles with how many people have each. With roleId, reads that role: what it gives on each thing and over whom, which profile fields it shows or changes, and who has it." + LEVEL_WORDS,
  kind: "read",
  doors: ["panel", "mcp"],
  health: "none",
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
          id: r.id, name: r.name, people: r.userCount ?? null, archived: r.archived,
          mandatory: mandatoryKind(r),
        }))),
      };
    }
    const role = roles.find((r) => r.id === roleId);
    if (!role) return { error: { code: "NOT_FOUND", message: "There is no such role." } };
    const [permissions, fieldAccess, people, fields] = await Promise.all([
      hrisApiRolesService.getRolePermissions(roleId),
      hrisApiRolesService.getRoleFieldAccess(roleId),
      hrisUserRolesService.getRoleUsers(roleId, { limit: LIST_LIMIT }),
      hrisApiUsersService.getFields().catch(() => []),
    ]);
    const names = new Map(fields.map((field) => [field.id, field.label]));
    return {
      id: role.id,
      name: role.name,
      description: role.description ?? null,
      archived: role.archived,
      ...(role.systemOwner ? { gives: "Everything. That can't be changed." } : {
        gives: spokenAccess(role, permissions.permissions),
        fields: fieldAccess.fields.map((f) => ({
          field: names.get(f.fieldId) ?? "a field that is gone",
          may: [
            { action: "VIEW", over: f.viewScopes }, { action: "ASK", over: f.askScopes ?? [] },
            { action: "EDIT", over: f.editScopes }, { action: "MANAGE", over: f.manageScopes },
          ].filter((grant) => grant.over.length > 0).map((grant) => spoken(grant)),
        })).filter((f) => f.may.length > 0),
      }),
      people: cut(
        people.items.map((u) => ({ id: u.id, name: displayName(u) || u.email, avatarUrl: u.avatarUrl ?? null })),
        role.userCount ?? people.items.length,
      ),
    };
  },
} satisfies Operation<Args>;
