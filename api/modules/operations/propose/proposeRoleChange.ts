import { roleChangeKind } from "@/api/modules/proposals/kinds";
import { LIST_LIMIT } from "../operation";
import { proposing } from "./proposing";

export const proposeRoleChange = proposing(roleChangeKind, {
  description:
    "Proposes giving and taking roles for one person or several — give, take, or both to swap one role for another — and shows it as a card with each person's roles before and after. Nothing changes until the person presses Apply; giving or taking Admin asks them to confirm it is them. Manager, System Owner and the default role are never given by hand. roleIds from get_role's list; personIds from search_people.",
  inputSchema: {
    type: "object",
    properties: {
      personIds: { type: "array", items: { type: "string", format: "uuid" }, maxItems: LIST_LIMIT },
      give: { type: "array", description: "Roles to give.", items: { type: "string", format: "uuid" }, maxItems: 10 },
      take: { type: "array", description: "Roles to take away.", items: { type: "string", format: "uuid" }, maxItems: 10 },
    },
    required: ["personIds"],
    additionalProperties: false,
  },
});
