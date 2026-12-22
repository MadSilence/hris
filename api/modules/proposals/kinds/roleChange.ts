import { whyNotByHand } from "@/models/role/roleTraits";
import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService/hrisApiRolesService";
import { hrisUserRolesService } from "@/api/modules/roles/services/hrisUserRolesService/hrisUserRolesService";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import type { Role } from "@/models/role/Role";
import { displayName } from "@/models/user/personName";
import { phrase, type Words } from "@/models/proposals/proposalWords";
import type { ProposalChange } from "../dto";
import type { ProposalKind } from "./proposalKind";

/** Roles given and taken for one person or many: a swap is one of each. */
export type RoleChangeArgs = { personIds: string[]; give?: string[]; take?: string[] };

/** The assistant never makes or unmakes an owner, whoever asks; otherwise the rule the dialog follows. */
const notByHand = (role: Role) => whyNotByHand(role, { readerIsOwner: false, held: true }) !== null;

type Person = { id: string; name: string; held: Role[] } | { id: string; name: string; refused: true };

const personOf = async (id: string): Promise<Person> => {
  try {
    const [user, held] = await Promise.all([hrisApiUsersService.getUser(id), hrisUserRolesService.getUserRoles(id)]);
    return { id, name: displayName(user) || user.email || id, held };
  } catch {
    // A person whose roles the reader may not see is one whose roles they may not change.
    return { id, name: id, refused: true };
  }
};

const names = (roles: Role[]): Words => roles.map((role) => role.name).sort().join(", ") || phrase("value.noRoles");

/**
 * Through the same endpoints as the Assign roles dialog, so the server's rule decides: who may give a role, to whom,
 * and "confirm it is you" for an administrator's role, asked on the card.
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
    for (const role of [...give, ...take].filter(notByHand)) warnings.push(phrase("warning.roleNotByHand", { role: role.name }));
    for (const role of give.filter((role) => role.archived)) warnings.push(phrase("warning.roleArchived", { role: role.name }));
    const giving = give.filter((role) => !notByHand(role) && !role.archived);
    const taking = take.filter((role) => !notByHand(role));
    if ([...giving, ...taking].some((role) => role.isAdmin)) warnings.push(phrase("warning.roleConfirm"));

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
    return {
      title: phrase("title.roleChange", {
        count: changes.length,
        name: changes.length === 1 && typeof changes[0].name === "string" ? changes[0].name : "",
      }),
      changes,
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
    // Each person's change is one step: "confirm it is you" or a refusal leaves that person as they were.
    for (const personId of args.personIds) {
      const held = new Set((await hrisUserRolesService.getUserRoles(personId)).map((role) => role.id));
      await hrisUserRolesService.changeRoles(personId,
        (args.give ?? []).filter((id) => givable(id) && !held.has(id)),
        (args.take ?? []).filter((id) => takable(id) && held.has(id)));
    }
    return null;
  },
};
