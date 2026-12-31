import { attendanceEntryKind } from "@/api/modules/proposals/kinds";
import { proposing } from "./proposing";

export const proposeAttendanceEntry = proposing(attendanceEntryKind, {
  health: "none",
  description:
    "Proposes logging a span of the reader's own worked time on one day, and shows it as a card with what that day already holds. Nothing is logged until the person presses Apply. personId is the reader's own id.",
  inputSchema: {
    type: "object",
    properties: {
      personId: { type: "string", format: "uuid", description: "The reader's own id." },
      date: { type: "string", format: "date" },
      startTime: { type: "string", maxLength: 5, description: "HH:mm, e.g. 09:00." },
      endTime: { type: "string", maxLength: 5, description: "HH:mm, later than the start on the same day." },
      description: { type: "string", maxLength: 500, description: "What the time was spent on." },
    },
    required: ["personId", "date", "startTime", "endTime"],
    additionalProperties: false,
  },
});
