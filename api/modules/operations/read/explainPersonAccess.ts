import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService/hrisApiRolesService";
import { hrisUserRolesService } from "@/api/modules/roles/services/hrisUserRolesService/hrisUserRolesService";
import type { Operation } from "../operation";
import { LEVEL_WORDS, grantsOf, rolesGranting, spoken, subjectProblem, subjectSchema, type AccessSubject } from "./roleGrants";

type Args = AccessSubject & { personId: string };

/** "Why can't P see X": which of P's roles grant it and over whom — or none, and which roles would. */
export const explainPersonAccess: Operation<Args> = {
  name: "explain_person_access",
  description:
    "Explains why a person may or may not see or do one thing — an area (area) or a people field (field): which of their roles grant it and over whom, or that none does and which roles would. Over whom is a relation (their own record, their reports, their department): to say whether it reaches one colleague, read both people with get_person." + LEVEL_WORDS,
  kind: "read",
  doors: ["panel", "mcp"],
  inputSchema: {
    type: "object",
    properties: { personId: { type: "string", format: "uuid" }, ...subjectSchema },
    required: ["personId"],
    additionalProperties: false,
  },
  handler: async ({ personId, ...subject }) => {
    const problem = subjectProblem(subject);
    if (problem) return { error: { code: "INVALID_ARGUMENTS", message: problem } };
    const held = await hrisUserRolesService.getUserRoles(personId);
    if (held.some((r) => r.systemOwner)) {
      return { subject: subject.area ?? subject.field, systemOwner: true, granted: true, by: [] };
    }
    const by = (await Promise.all(held.map(async (role) => ({ role, grants: await grantsOf(role, subject) }))))
      .filter((g) => g.grants.length > 0)
      .map(({ role, grants }) => ({ role: role.name, grants: grants.map(spoken) }));
    const answer = {
      subject: subject.area ?? subject.field,
      roles: held.map((r) => r.name),
      granted: by.length > 0,
      by,
    };
    if (by.length > 0) return answer;
    const would = await rolesGranting(await hrisApiRolesService.getRoles(false), subject);
    return { ...answer, wouldGrantIt: would.map(({ role, grants }) => ({ id: role.id, name: role.name, grants: grants.map(spoken) })) };
  },
};
