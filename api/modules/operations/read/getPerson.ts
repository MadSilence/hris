import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { NOT_VISIBLE, type Operation } from "../operation";
import { personField } from "./personFields";
import { displayName } from "@/models/user/personName";

/** One person's profile as the reader sees it: a withheld or masked field is said, not left out. */
export const getPerson: Operation<{ personId: string }> = {
  name: "get_person",
  description: "Reads one person's profile as you may see it. Fields you may not see come back as notVisibleToYou.",
  kind: "read",
  doors: ["panel", "mcp"],
  inputSchema: {
    type: "object",
    properties: { personId: { type: "string", format: "uuid" } },
    required: ["personId"],
    additionalProperties: false,
  },
  handler: async ({ personId }) => {
    const user = await hrisApiUsersService.getUser(personId);
    const fields: Record<string, unknown> = {};
    const row = user as unknown as Parameters<typeof personField>[0];
    for (const [key, access] of Object.entries(user.fieldAccess ?? {})) fields[key] = personField(row, key, access === "MASKED" ? "masked" : "yes");
    return {
      id: user.id,
      name: displayName(user),
      avatarUrl: user.avatarUrl ?? null,
      email: user.email ?? NOT_VISIBLE,
      status: user.status ?? NOT_VISIBLE,
      fields,
    };
  },
};
