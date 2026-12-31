import { HAND_OVER_KINDS, handOverKind } from "@/api/modules/proposals/kinds";
import { proposing } from "./proposing";

export const proposeHandOver = proposing(handOverKind, {
  health: "none",
  description:
    "Proposes giving what depends on one person to another — time off requests waiting for them, open tasks, approval steps in time off policies, onboardings and offboardings they run — and shows it as a card. Nothing changes until the person presses Apply; the first person goes on working. Read get_person_duties first. Leave what out for all of it. personIds from search_people.",
  inputSchema: {
    type: "object",
    properties: {
      personId: { type: "string", format: "uuid", description: "Whose work it is now." },
      toPersonId: { type: "string", format: "uuid", description: "Who takes it." },
      what: { type: "array", items: { type: "string", enum: [...HAND_OVER_KINDS] }, maxItems: HAND_OVER_KINDS.length },
    },
    required: ["personId", "toPersonId"],
    additionalProperties: false,
  },
});
