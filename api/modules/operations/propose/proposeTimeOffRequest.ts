import { timeOffRequestKind } from "@/api/modules/proposals/kinds";
import { proposing } from "./proposing";

export const proposeTimeOffRequest = proposing(timeOffRequestKind, {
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
        enum: ["FULL_DAY", "FIRST_HALF", "SECOND_HALF"],
        description: "The first day: whole, morning or afternoon. A whole day when not given.",
      },
      endPart: {
        type: "string",
        enum: ["FULL_DAY", "FIRST_HALF", "SECOND_HALF"],
        description: "The last day: whole, morning or afternoon. A whole day when not given.",
      },
      reason: { type: "string", maxLength: 1000, description: "A note for the approver, in the person's words." },
    },
    required: ["personId", "assignmentId", "startDate", "endDate"],
    additionalProperties: false,
  },
});
