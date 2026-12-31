import { processStartKind } from "@/api/modules/proposals/kinds";
import { proposing } from "./proposing";

const id = { type: "string", format: "uuid" } as const;

export const proposeProcessStart = proposing(processStartKind, {
  health: "none",
  description:
    "Proposes starting an onboarding or an offboarding for one person from a Lifecycle template, and shows it as a card. Nothing starts until the person presses Apply. Call it with what is known: when something is missing — the template, a start date, an email, who runs it, the mentor, who does a task — it says what to ask. Ask the person; never fill it in yourself. An offboarding needs the last working day recorded on the profile first.",
  inputSchema: {
    type: "object",
    properties: {
      type: { type: "string", enum: ["ONBOARDING", "OFFBOARDING"] },
      personId: id,
      templateId: id,
      startDate: { type: "string", format: "date", description: "Only when their profile has none." },
      email: { type: "string", maxLength: 254, description: "Only when their profile has none." },
      managerId: { ...id, description: "Who runs it; their manager when left out." },
      mentorId: id,
      mentorTasks: { type: "string", enum: ["GIVE_TO_MANAGER", "LEAVE_OUT"], description: "With no mentor: what becomes of the mentor's tasks." },
      doers: {
        type: "array",
        maxItems: 40,
        items: { type: "object", properties: { taskId: id, personId: id }, required: ["taskId", "personId"], additionalProperties: false },
      },
    },
    required: ["type", "personId"],
    additionalProperties: false,
  },
});
