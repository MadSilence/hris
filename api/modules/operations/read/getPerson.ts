import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { NOT_VISIBLE, type Operation } from "../operation";
import { leaveNameWithheld } from "./names";
import { personField, POLICY } from "./personFields";
import { displayName } from "@/models/user/personName";

/** One person's profile as the reader sees it: a withheld field is said, not left out. */
export const getPerson = {
  name: "get_person",
  description: "Reads one person's profile as you may see it. Fields you may not see come back as notVisibleToYou.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "switched",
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
    const keys = Object.keys(user.fieldAccess ?? {});
    const withheld = keys.includes(POLICY) ? await leaveNameWithheld() : undefined;
    for (const key of keys) fields[key] = personField(row, key, "yes", withheld);
    return {
      id: user.id,
      name: displayName(user),
      avatarUrl: user.avatarUrl ?? null,
      email: user.email ?? NOT_VISIBLE,
      status: user.status ?? NOT_VISIBLE,
      fields,
    };
  },
} satisfies Operation<{ personId: string }>;
