import { timeOffDecisionKind } from "@/api/modules/proposals/kinds";
import { proposing } from "./proposing";

export const proposeTimeOffDecision = proposing(timeOffDecisionKind, {
  health: "switched",
  description:
    "Proposes approving or rejecting one time-off request that waits for the reader's decision, and shows it as a card with the request and the balance after. Nothing is decided until the person presses Approve or Decline. requestId from list_requests_awaiting_me.",
  inputSchema: {
    type: "object",
    properties: {
      requestId: { type: "string", format: "uuid", description: "A request from list_requests_awaiting_me." },
      decision: { type: "string", enum: ["APPROVE", "REJECT"] },
      comment: { type: "string", maxLength: 1000, description: "Rejecting only: a comment the requester is shown." },
    },
    required: ["requestId", "decision"],
    additionalProperties: false,
  },
});
