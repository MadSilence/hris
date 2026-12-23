import { ASSIGNMENT_TARGETS, assignmentKind } from "@/api/modules/proposals/kinds";
import { LIST_LIMIT } from "../operation";
import { proposing } from "./proposing";

export const proposeAssignment = proposing(assignmentKind, {
  description:
    "Proposes putting hand-picked people into a team, department, office, legal entity, job, holiday calendar or time-off policy, and shows it as a card with who is assigned and who is skipped and why. Nothing changes until the person presses Apply. targetId from list_org_units (holiday calendars from list_public_holidays, policies from list_time_off_policies); personIds from search_people. Roles are propose_role_change; how the whole company gets holiday calendars is propose_holiday_calendars.",
  inputSchema: {
    type: "object",
    properties: {
      target: { type: "string", enum: ASSIGNMENT_TARGETS },
      targetId: { type: "string", format: "uuid" },
      personIds: { type: "array", items: { type: "string", format: "uuid" }, maxItems: LIST_LIMIT },
      effectiveFrom: { type: "string", format: "date", description: "When it takes effect; today when not given." },
    },
    required: ["target", "targetId", "personIds"],
    additionalProperties: false,
  },
});
