import { errorCodes } from "@/lib/errors/codes";
import { whyNotByHand } from "@/models/role/roleTraits";
import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService/hrisApiRolesService";
import { hrisUserRolesService } from "@/api/modules/roles/services/hrisUserRolesService/hrisUserRolesService";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { hrisApiAssignmentsService } from "@/api/modules/assignments/services/hrisAssignmentsService";
import type { AssignmentRequest } from "@/api/modules/assignments/dto";
import { isoToday } from "@/lib/date";
import type { Role } from "@/models/role/Role";
import { displayName } from "@/models/user/personName";
import { phrase, type Words } from "@/models/proposals/proposalWords";
import { ApiError } from "@/components/clients/exceptions";
import type { ProposalChange, ProposalRefusal } from "../dto";
import type { ProposalKind } from "./proposalKind";

/** Roles given and taken for one person or many: a swap is one of each. `from`: a later day they are given on. */
export type RoleChangeArgs = { personIds: string[]; give?: string[]; take?: string[]; from?: string };

/** The assistant never makes or unmakes an owner, whoever asks; otherwise the rule the dialog follows. */
const whyNot = (role: Role) => whyNotByHand(role, { readerIsOwner: false, held: true });
const notByHand = (role: Role) => whyNot(role) !== null;

const ROLES = "/roles";

/** A role given on a later day goes through the role's own assignment, which keeps it until then. */
const startOf = (personIds: string[], from: string): AssignmentRequest => ({
  targetType: "USER",
  targetPayload: { userIds: personIds },
  effectiveFrom: from,
  effectiveTo: null,
});

/** The day the roles are given on, when it is still ahead; a day already come is today, which is by hand. */
const laterDay = ({ from }: RoleChangeArgs): string | null => (from && from > isoToday() ? from : null);

type Person = { id: string; name: string; held: Role[] } | { id: string; name: string; refused: true };

const personOf = async (id: string): Promise<Person> => {
  const [name, held] = await Promise.all([nameOf(id), hrisUserRolesService.getUserRoles(id).catch(() => null)]);
  // A person whose roles the reader may not see is one whose roles they may not change.
  return held ? { id, name, held } : { id, name, refused: true };
};

const nameOf = async (id: string): Promise<string> => {
  const user = await hrisApiUsersService.getUser(id).catch(() => null);
  return (user && (displayName(user) || user.email)) || id;
};

type Step = { personId: string; give: string[]; take: string[] };

/** Gives each role from its day on, to those who do not have it; throws when it was given to nobody. */
const giveLater = async (steps: Step[], from: string): Promise<{ given: number; skipped: number }> => {
  let given = 0;
  let skipped = 0;
  for (const roleId of new Set(steps.flatMap((step) => step.give))) {
    const personIds = steps.filter((step) => step.give.includes(roleId)).map((step) => step.personId);
    const { summary } = await hrisApiAssignmentsService.apply(ROLES, roleId, startOf(personIds, from));
    given += summary.created;
    skipped += summary.skipped + summary.failed;
  }
  return { given, skipped };
};

const names = (roles: Role[]): Words => roles.map((role) => role.name).sort().join(", ") || phrase("value.noRoles");

/**
 * Through the same endpoints as the Assign roles dialog, so the server's rule decides who may give a role, and to whom.
 */
export const roleChangeKind: ProposalKind<RoleChangeArgs> = {
  operation: "propose_role_change",
  preview: async (args) => {
    const roles = await hrisApiRolesService.getRoles(true);
    const byId = new Map(roles.map((role) => [role.id, role]));
    const give = (args.give ?? []).map((id) => byId.get(id)).filter((role): role is Role => !!role);
    const take = (args.take ?? []).map((id) => byId.get(id)).filter((role): role is Role => !!role);
    const warnings: Words[] = [];
    const unknown = [...(args.give ?? []), ...(args.take ?? [])].filter((id) => !byId.has(id));
    if (unknown.length > 0) return { title: "", changes: [], fingerprint: "", blocked: "A role picked is not one of the company's roles: take its id from get_role or the person's roles." };
    for (const role of [...give, ...take].filter(notByHand)) warnings.push(phrase("warning.roleNotByHand", { role: role.name, why: whyNot(role) ?? "" }));
    for (const role of give.filter((role) => role.archived)) warnings.push(phrase("warning.roleArchived", { role: role.name }));
    const giving = give.filter((role) => !notByHand(role) && !role.archived);
    const taking = take.filter((role) => !notByHand(role));

    const later = laterDay(args);
    if (later && take.length > 0) {
      return { title: "", changes: [], fingerprint: "", blocked: "Only giving a role can wait for a day: propose taking the other one away apart, without a day." };
    }

    const people = await Promise.all(args.personIds.map(personOf));
    const changes: ProposalChange[] = [];
    const state: string[] = [];
    for (const person of people) {
      if ("refused" in person) {
        warnings.push(phrase("warning.roleOutOfReach", { name: person.name }));
        continue;
      }
      const heldIds = new Set(person.held.map((role) => role.id));
      const after = [
        ...person.held.filter((role) => !taking.some((taken) => taken.id === role.id)),
        ...giving.filter((role) => !heldIds.has(role.id)),
      ];
      state.push(`${person.id}:${[...heldIds].sort().join(",")}`);
      if (after.length === person.held.length && after.every((role) => heldIds.has(role.id))) continue;
      changes.push({ name: person.name, from: names(person.held), to: names(after) });
    }
    if (later && changes.length > 0) {
      const waiting = people.filter((person) => !("refused" in person)).map((person) => person.id);
      const skips = await Promise.all(giving.map((role) => hrisApiAssignmentsService.preview(ROLES, role.id, startOf(waiting, later))));
      for (const skip of skips.flatMap(({ toSkip }) => toSkip).filter(({ reason }) => reason !== "DUPLICATE")) {
        warnings.push(phrase("warning.skipped", { name: displayName(skip) || skip.email, reason: skip.reason }));
      }
    }
    return {
      title: phrase("title.roleChange", {
        count: changes.length,
        name: changes.length === 1 && typeof changes[0].name === "string" ? changes[0].name : "",
      }),
      changes,
      ...(later && changes.length > 0 ? { from: phrase("value.date", { date: { date: later } }) } : {}),
      warnings,
      ...(changes.length === 0 ? { blocked: "Nobody picked would have their roles changed." } : {}),
      fingerprint: JSON.stringify(state.sort()),
    };
  },
  apply: async (args) => {
    const roles = new Map((await hrisApiRolesService.getRoles(true)).map((role) => [role.id, role]));
    // Exactly what the card showed: an archived role is not given, one given by the structure is never touched.
    const givable = (id: string) => {
      const role = roles.get(id);
      return !!role && !notByHand(role) && !role.archived;
    };
    const takable = (id: string) => {
      const role = roles.get(id);
      return !!role && !notByHand(role);
    };
    const failures: { personId: string; error: unknown }[] = [];
    const steps: Step[] = [];
    for (const personId of args.personIds) {
      try {
        const held = new Set((await hrisUserRolesService.getUserRoles(personId)).map((role) => role.id));
        steps.push({
          personId,
          give: (args.give ?? []).filter((id) => givable(id) && !held.has(id)),
          take: (args.take ?? []).filter((id) => takable(id) && held.has(id)),
        });
      } catch (error) {
        failures.push({ personId, error });
      }
    }
    let changed = 0;
    const later = laterDay(args);
    if (later) {
      const { given } = await giveLater(steps, later);
      if (given === 0 && failures.length === 0) throw new Error("Nobody can be given this role from that day.");
      changed = given;
      steps.length = 0;
    }
    for (const step of steps.filter((s) => s.give.length + s.take.length > 0)) {
      try {
        // Each person's change is one step: a refusal leaves that person as they were, and the rest go on.
        await hrisUserRolesService.changeRoles(step.personId, step.give, step.take);
        changed += 1;
      } catch (error) {
        failures.push({ personId: step.personId, error });
      }
    }
    if (failures.length === 0) return null;
    // Nobody changed: that is the whole proposal refused, not a proposal applied.
    if (changed === 0) throw failures[0].error;
    const refused = new Map<string, string[]>();
    for (const { personId, error } of failures) {
      const code = error instanceof ApiError && error.code ? error.code : errorCodes.web.SERVER_ERROR;
      refused.set(code, [...(refused.get(code) ?? []), await nameOf(personId)]);
    }
    return { refused: [...refused].map(([code, names]): ProposalRefusal => ({ code, names })) };
  },
};
