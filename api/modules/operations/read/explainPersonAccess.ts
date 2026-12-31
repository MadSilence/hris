import { callerId } from "@/api/clients/hrisApiClient/callerId";
import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService/hrisApiRolesService";
import { hrisUserRolesService } from "@/api/modules/roles/services/hrisUserRolesService/hrisUserRolesService";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import type { EffectiveAccess } from "@/models/access";
import { ACCESS_ACTIONS } from "@/models/access/AccessAction";
import type { Operation } from "../operation";
import { LEVEL_WORDS, grantsOf, ownToo, rolesGranting, spoken, subjectName, subjectProblem, subjectSchema, type AccessSubject } from "./roleGrants";

type Args = AccessSubject & { personId?: string };

/** What anybody may be told about themselves: whether they have it, and never what it holds or who else does. */
const ownAnswer = async (access: EffectiveAccess, subject: AccessSubject) => {
  const wanted = (action: string) => !subject.action || subject.action === action;
  // A field's own scopes are not in this answer, only its strongest level, which includes the ones under it.
  const level = subject.field ? access.fields[subject.field] : undefined;
  const actions = subject.area
    ? Object.entries(access.permissions[subject.area as keyof EffectiveAccess["permissions"]] ?? {})
        .filter(([action, over]) => wanted(action) && over.length > 0)
        .map(([action, over]) => spoken({ action, over }, subject.area))
    : (level === "ASK" ? ["VIEW", "ASK"] : ACCESS_ACTIONS.slice(0, level ? ACCESS_ACTIONS.indexOf(level) + 1 : 0)).filter(wanted).map((action) => ({ level: spoken({ action, over: [] }).level }));
  return {
    subject: await subjectName(subject),
    ...ownToo(subject),
    granted: actions.length > 0,
    ...(actions.length > 0
      ? { may: actions, note: "It may still not reach everybody: what is outside it stays hidden." }
      : { why: "None of their roles gives this. A System owner or an Admin decides who gets it." }),
  };
};

/**
 * "Why can't P see X": which of P's roles grant it and over whom — or none, and which roles would. That whole answer is
 * for a System owner or an Admin; anybody else is told about themselves alone.
 */
export const explainPersonAccess: Operation<Args> = {
  name: "explain_person_access",
  description:
    "Explains why a person may or may not see or do one thing — an area (area) or a people field (field). Leave personId out for the person asking, who gets a short answer about themselves. About somebody else only a System owner or an Admin is answered: which of their roles grant it and over whom, or that none does and which roles would. Over whom is a relation (their own record, their reports, their department): to say whether it reaches one colleague, read both people with get_person." + LEVEL_WORDS,
  kind: "read",
  doors: ["panel", "mcp"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: { personId: { type: "string", format: "uuid" }, ...subjectSchema },
    additionalProperties: false,
  },
  handler: async ({ personId, ...subject }) => {
    const problem = subjectProblem(subject);
    if (problem) return { error: { code: "INVALID_ARGUMENTS", message: problem } };
    const [access, me] = await Promise.all([hrisApiUsersService.getOwnAccess(), callerId()]);
    const about = personId ?? me;
    if (!access.systemOwner && !access.admin) {
      if (about === me) return ownAnswer(access, subject);
      return { error: { code: "ACCESS_DENIED", message: "Only a System owner or an Admin is told why somebody else can or can't see something. Say that in one line and don't look for it another way." } };
    }
    if (!about) return { error: { code: "INVALID_ARGUMENTS", message: "Name the person." } };
    const all = await hrisUserRolesService.getUserRoles(about);
    // An archived role stays with its person and gives nothing.
    const held = all.filter((r) => !r.archived);
    const archived = all.filter((r) => r.archived).map((r) => r.name);
    if (held.some((r) => r.systemOwner)) {
      return { subject: await subjectName(subject), systemOwner: true, granted: true, by: [] };
    }
    const by = (await Promise.all(held.map(async (role) => ({ role, grants: await grantsOf(role, subject) }))))
      .filter((g) => g.grants.length > 0)
      .map(({ role, grants }) => ({ role: role.name, grants: grants.map((grant) => spoken(grant, subject.area)) }));
    const answer = {
      subject: await subjectName(subject),
      roles: held.map((r) => r.name),
      ...(archived.length > 0 ? { archivedRolesGivingNothing: archived } : {}),
      ...ownToo(subject),
      granted: by.length > 0,
      by,
    };
    if (by.length > 0) return answer;
    const would = await rolesGranting(await hrisApiRolesService.getRoles(false), subject);
    return { ...answer, wouldGrantIt: would.map(({ role, grants }) => ({ id: role.id, name: role.name, grants: grants.map((grant) => spoken(grant, subject.area)) })) };
  },
};
