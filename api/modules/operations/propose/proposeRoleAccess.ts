import { roleAccessKind, type RoleAccessArgs } from "@/api/modules/proposals/kinds";
import { proposing } from "./proposing";
import { GIVES_SCHEMA, GIVES_WORDS } from "./roleGives";

export const proposeRoleAccess = proposing<RoleAccessArgs>(roleAccessKind, {
  health: "none",
  description:
    "Proposes a change to what a role gives — Manager and Team lead too — and shows it as a card with each box before and after. Everything not named stays as it is. Nothing changes until the person presses Apply; it then holds for everyone with the role. roleId from get_role's list. What people see of single profile fields is set on the role's Profile fields tab, not here." +
    GIVES_WORDS,
  inputSchema: {
    type: "object",
    properties: { roleId: { type: "string", format: "uuid" }, gives: GIVES_SCHEMA },
    required: ["roleId", "gives"],
    additionalProperties: false,
  },
});
