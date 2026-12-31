import { timeOffRequestKind } from "@/api/modules/proposals/kinds";
import { proposing } from "./proposing";

export const proposeTimeOffRequest = proposing(timeOffRequestKind, {
  health: "switched",
  description:
    "Proposes a time-off request for a person — the reader, or someone they may request for — and shows it as a card with the days it charges, the balance before and after, and who else is off. Nothing is requested until the person presses Send request. personId from search_people (or the reader's own id); assignmentId is the person's policy assignment, from get_time_off_balances.",
  inputSchema: {
    type: "object",
    properties: {
      personId: { type: "string", format: "uuid" },
      assignmentId: { type: "string", format: "uuid", description: "The person's policy assignment, from get_time_off_balances." },
      startDate: { type: "string", format: "date" },
      endDate: { type: "string", format: "date" },
      startPart: {
        type: "string",
        enum: ["FULL_DAY", "FIRST_HALF", "SECOND_HALF", "HOURS"],
        description: "The first day: whole, its first or second half. A whole day when not given. HOURS, on both parts of a one-day request, only for a policy counted in hours.",
      },
      endPart: {
        type: "string",
        enum: ["FULL_DAY", "FIRST_HALF", "SECOND_HALF", "HOURS"],
        description: "The last day: whole, its first or second half, or HOURS as startPart. A whole day when not given.",
      },
      fromHour: { type: "integer", minimum: 0, maximum: 23, description: "With both parts HOURS: the hour it starts." },
      toHour: { type: "integer", minimum: 1, maximum: 24, description: "With both parts HOURS: the hour it ends." },
      reason: { type: "string", maxLength: 1000, description: "A note for the approver, in the person's words." },
    },
    required: ["personId", "assignmentId", "startDate", "endDate"],
    additionalProperties: false,
  },
});
