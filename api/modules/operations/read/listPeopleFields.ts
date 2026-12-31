import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import type { Operation } from "../operation";

/** The fields this reader may filter and sort people by. */
export const listPeopleFields: Operation = {
  name: "list_people_fields",
  description:
    "Lists the people fields you may filter and sort by, with their type and, for choice fields, their options. Call it before search_people.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "none",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  handler: async () => {
    const fields = await hrisApiUsersService.getFields();
    return {
      fields: fields
        .filter((f) => f.level !== "NONE")
        .map((f) => ({
          key: f.id,
          label: f.label,
          type: f.type,
          group: f.group ?? null,
          options: f.options?.map((o) => ({ id: o.id, label: o.label })) ?? null,
          operators: f.operators ?? null,
          sortable: f.sortable ?? false,
        })),
    };
  },
};
