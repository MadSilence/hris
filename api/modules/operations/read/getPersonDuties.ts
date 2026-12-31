import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { cut, NOT_VISIBLE, type Operation } from "../operation";
import { named } from "./names";

type Args = { personId: string };

/** What hangs on one person: read from what ending their employment would hand on, which changes nothing. */
export const getPersonDuties: Operation<Args> = {
  name: "get_person_duties",
  description:
    "Finds what depends on one person: time off requests waiting for their decision, their open tasks, the time off policies naming them as approver, the onboardings and offboardings they run, and how many people report to them. Use it before somebody leaves, changes job or is deleted. To give it to somebody else, use propose_hand_over; direct reports get a new manager with propose_profile_update.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "unread",
  inputSchema: {
    type: "object",
    properties: { personId: { type: "string", format: "uuid" } },
    required: ["personId"],
    additionalProperties: false,
  },
  handler: async ({ personId }) => {
    const impact = await hrisApiUsersService.getTerminationImpact(personId);
    const has = impact.decisions;
    return {
      requests: cut((has?.requests ?? []).map((r) => ({ from: named(r.requester) ?? NOT_VISIBLE, startDate: r.startDate, endDate: r.endDate }))),
      tasks: cut((has?.tasks ?? []).map((t) => ({ title: t.title, about: named(t.subject) ?? NOT_VISIBLE }))),
      approverInPolicies: cut([...new Map((has?.policies ?? []).map((p) => [p.policyId, p.policyName ?? NOT_VISIBLE])).values()]),
      processes: cut((has?.processes ?? []).map((p) => ({ type: p.type, about: named(p.subject) ?? NOT_VISIBLE }))),
      directReports: impact.directReportsToReassign,
    };
  },
};
