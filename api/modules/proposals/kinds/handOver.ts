import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import type { HandOverKind, LeaverDecisionsDTO } from "@/api/modules/users/clients/hrisApiUsersClient";
import { displayName } from "@/models/user/personName";
import { phrase } from "@/models/proposals/proposalWords";
import type { ProposalKind } from "./proposalKind";

export const HAND_OVER_KINDS = ["REQUESTS", "TASKS", "POLICIES", "PROCESSES"] as const satisfies readonly HandOverKind[];

export type HandOverArgs = { personId: string; toPersonId: string; what?: HandOverKind[] };

const idsOf = (has: LeaverDecisionsDTO | null | undefined, kind: HandOverKind): string[] => {
  switch (kind) {
    case "REQUESTS": return (has?.requests ?? []).map((one) => one.requestId);
    case "TASKS": return (has?.tasks ?? []).map((one) => one.taskId);
    case "POLICIES": return [...new Set((has?.policies ?? []).map((one) => one.policyId))];
    case "PROCESSES": return (has?.processes ?? []).map((one) => one.processId);
  }
};

/** What one person looks after goes to another, now; the first goes on working. */
export const handOverKind: ProposalKind<HandOverArgs> = {
  operation: "propose_hand_over",
  preview: async ({ personId, toPersonId, what }) => {
    const [from, to, impact] = await Promise.all([
      hrisApiUsersService.getUser(personId),
      hrisApiUsersService.getUser(toPersonId),
      hrisApiUsersService.getTerminationImpact(personId),
    ]);
    const kinds = what?.length ? HAND_OVER_KINDS.filter((kind) => what.includes(kind)) : HAND_OVER_KINDS;
    const given = kinds.map((kind) => ({ kind, ids: idsOf(impact.decisions, kind) })).filter((one) => one.ids.length > 0);
    return {
      title: phrase("title.handOver", { from: displayName(from), to: displayName(to) }),
      changes: given.map(({ kind, ids }) => ({
        name: phrase("row.handOver", { kind, count: ids.length }),
        from: displayName(from),
        to: displayName(to),
      })),
      ...(personId === toPersonId ? { blocked: "Pick somebody else to take it." }
        : given.length === 0 ? { blocked: "Nothing of that kind depends on this person." } : {}),
      fingerprint: JSON.stringify(given.map((one) => [one.kind, [...one.ids].sort()])),
    };
  },
  apply: ({ personId, toPersonId, what }) => hrisApiUsersService.handOver(personId, toPersonId, what ?? []),
};
