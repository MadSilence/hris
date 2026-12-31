import { roleChangeKind } from "@/api/modules/proposals/kinds";
import { LIST_LIMIT } from "../operation";
import { proposing } from "./proposing";

export const proposeRoleChange = proposing(roleChangeKind, {
  health: "none",
  description:
    "Proposes giving and taking roles for one person or several — give, take, or both to swap one role for another — and shows it as a card with each person's roles before and after. Nothing changes until the person presses Apply. Manager and Team lead follow the structure (who has people reporting to them, who leads a team), All employees is everybody's, and System owner is given by an owner: none of them is given here. With from, the roles are given on that later day; it works with give only. There is no last day here: a role for a while is set on the People tab of the role's page, so say that and show that page. roleIds from get_role's list; personIds from search_people.",
  inputSchema: {
    type: "object",
    properties: {
      personIds: { type: "array", items: { type: "string", format: "uuid" }, maxItems: LIST_LIMIT },
      give: { type: "array", description: "Roles to give.", items: { type: "string", format: "uuid" }, maxItems: 10 },
      from: { type: "string", format: "date", description: "The day the role starts, when it is not today." },
      take: { type: "array", description: "Roles to take away.", items: { type: "string", format: "uuid" }, maxItems: 10 },
    },
    required: ["personIds"],
    additionalProperties: false,
  },
});
