import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService/hrisApiRolesService";
import { hrisUserRolesService } from "@/api/modules/roles/services/hrisUserRolesService/hrisUserRolesService";
import type { Operation } from "../operation";
import { LEVEL_WORDS, spoken } from "./roleGrants";

type Args = { personId: string };

/** What one person may see and do: their roles, and what those roles grant together. */
export const getPersonAccess = {
  name: "get_person_access",
  description:
    "Reads what a person may see and do: the roles they have and what those roles give together — each thing and level with over whom, and each field they may view or edit. For whoever may manage people's roles." + LEVEL_WORDS,
  kind: "read",
  doors: ["panel", "mcp"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: { personId: { type: "string", format: "uuid" } },
    required: ["personId"],
    additionalProperties: false,
  },
  handler: async ({ personId }) => {
    // An archived role stays with its person and gives nothing.
    const roles = (await hrisUserRolesService.getUserRoles(personId)).filter((r) => !r.archived);
    const preview = await hrisApiRolesService.previewRoleAccess(roles.map((r) => r.id));
    return {
      roles: roles.map((r) => ({ id: r.id, name: r.name })),
      systemOwner: preview.systemOwner,
      may: preview.permissions.map((p) => ({ what: p.label, ...spoken({ action: p.action, over: p.scopes }, p.resourceCode) })),
      fields: preview.fields.map((f) => ({ field: f.label, ...spoken({ action: f.action, over: f.scopes }) })),
    };
  },
} satisfies Operation<Args>;
