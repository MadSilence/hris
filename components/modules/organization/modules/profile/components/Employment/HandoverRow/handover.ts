import type { PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import type { LeaverDecisionsDTO, LeaverReassignment } from "@/api/modules/users/clients/hrisApiUsersClient";

/**
 * Whom one kind of a leaver's work goes to: the line manager (the default, sent as nobody so the manager of the last
 * day takes it), a person picked, or nobody — it stays with the leaver.
 */
export type HandoverChoice = { kind: "manager" } | { kind: "person"; person: PickedUser } | { kind: "keep" };

export const HANDOVER_KINDS = ["units", "requests", "tasks", "processes", "policies"] as const;
export type HandoverKind = (typeof HANDOVER_KINDS)[number];

export type HandoverChoices = Record<HandoverKind, HandoverChoice>;

export const DEFAULT_HANDOVER: HandoverChoices = {
  units: { kind: "manager" },
  requests: { kind: "manager" },
  tasks: { kind: "manager" },
  processes: { kind: "manager" },
  policies: { kind: "manager" },
};

/** What the person looks after, as the rows count it; a kind with nothing is left out. */
export type HandoverItem =
  | { kind: "units"; names: string[] }
  | { kind: "requests"; people: number }
  | { kind: "tasks"; count: number }
  | { kind: "processes"; onboardings: number; offboardings: number; count: number }
  | { kind: "policies"; count: number };

export const handoverItemsOf = (decisions: LeaverDecisionsDTO | null | undefined): HandoverItem[] => {
  if (!decisions) return [];
  const out: HandoverItem[] = [];
  const units = decisions.units ?? [];
  if (units.length > 0) out.push({ kind: "units", names: units.map((u) => u.name) });
  if (decisions.requests.length > 0) {
    // "Time off of 4 people": the requests are counted by whose they are.
    const people = new Set(decisions.requests.map((r) => r.requester?.id ?? r.requestId));
    out.push({ kind: "requests", people: people.size });
  }
  if (decisions.tasks.length > 0) out.push({ kind: "tasks", count: decisions.tasks.length });
  const processes = decisions.processes ?? [];
  if (processes.length > 0) {
    out.push({
      kind: "processes",
      onboardings: processes.filter((p) => p.type === "ONBOARDING").length,
      offboardings: processes.filter((p) => p.type === "OFFBOARDING").length,
      count: processes.length,
    });
  }
  if (decisions.policies.length > 0) {
    out.push({ kind: "policies", count: new Set(decisions.policies.map((p) => p.policyId)).size });
  }
  return out;
};

const to = (choice: HandoverChoice): string | null => (choice.kind === "person" ? choice.person.id : null);
const keeps = (choice: HandoverChoice): boolean => choice.kind === "keep";

/** The choices as the API takes them: a person's id, nobody for the manager, and a keep flag per kind. */
export const toReassignment = (choices: HandoverChoices): LeaverReassignment => ({
  requestsTo: to(choices.requests),
  tasksTo: to(choices.tasks),
  policiesTo: to(choices.policies),
  processesTo: to(choices.processes),
  unitsTo: to(choices.units),
  keepRequests: keeps(choices.requests),
  keepTasks: keeps(choices.tasks),
  keepPolicies: keeps(choices.policies),
  keepProcesses: keeps(choices.processes),
  keepUnits: keeps(choices.units),
});
