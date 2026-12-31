import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService/hrisApiRolesService";
import type { Operation } from "../operation";
import { LEVEL_WORDS, ownToo, rolesGranting, spoken, subjectName, subjectProblem, subjectSchema, type AccessSubject } from "./roleGrants";

/** The reverse of get_person_access: which roles grant one thing, and to how many people. */
export const whoMayAccess = {
  name: "who_may_access",
  description:
    "Answers who may see or do one thing: an area of the product (area) or one people field (field). Lists every role that grants it, what it grants and over whom, and how many people have the role; the System owner may always do everything. For whoever may read roles; get_role lists the people who have a role." + LEVEL_WORDS,
  kind: "read",
  doors: ["panel", "mcp"],
  health: "none",
  inputSchema: { type: "object", properties: subjectSchema, additionalProperties: false },
  handler: async (subject) => {
    const problem = subjectProblem(subject);
    if (problem) return { error: { code: "INVALID_ARGUMENTS", message: problem } };
    const roles = await hrisApiRolesService.getRoles(false);
    const granting = await rolesGranting(roles, subject);
    return {
      subject: await subjectName(subject),
      ...ownToo(subject),
      systemOwner: "The System owner may do everything, whatever the roles say.",
      roles: granting.map(({ role, grants }) => ({
        id: role.id,
        name: role.name,
        people: role.userCount ?? null,
        everybody: role.isDefault || undefined,
        grants: grants.map((grant) => spoken(grant, subject.area)),
      })),
    };
  },
} satisfies Operation<AccessSubject>;
