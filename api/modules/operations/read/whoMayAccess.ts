import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService/hrisApiRolesService";
import type { Operation } from "../operation";
import { LEVEL_WORDS, rolesGranting, spoken, subjectProblem, subjectSchema, type AccessSubject } from "./roleGrants";

/** The reverse of get_person_access: which roles grant one thing, and to how many people. */
export const whoMayAccess: Operation<AccessSubject> = {
  name: "who_may_access",
  description:
    "Answers who may see or do one thing: an area of the product (area) or one people field (field). Lists every role that grants it, what it grants and over whom, and how many people hold the role; the System Owner may always do everything. For whoever may read roles; get_role lists a role's holders." + LEVEL_WORDS,
  kind: "read",
  doors: ["panel", "mcp"],
  inputSchema: { type: "object", properties: subjectSchema, additionalProperties: false },
  handler: async (subject) => {
    const problem = subjectProblem(subject);
    if (problem) return { error: { code: "INVALID_ARGUMENTS", message: problem } };
    const roles = await hrisApiRolesService.getRoles(false);
    const granting = await rolesGranting(roles, subject);
    return {
      subject: subject.area ?? subject.field,
      systemOwner: "The System Owner may do everything, whatever the roles say.",
      roles: granting.map(({ role, grants }) => ({
        id: role.id,
        name: role.name,
        holders: role.userCount ?? null,
        everybody: role.isDefault || undefined,
        grants: grants.map(spoken),
      })),
    };
  },
};
