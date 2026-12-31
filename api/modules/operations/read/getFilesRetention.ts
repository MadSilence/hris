import { hrisLeaverRetentionService } from "@/api/modules/leaverRetention/services";
import type { Operation } from "../operation";

/** How long the company keeps the files of people who left, as Data and privacy shows it. */
export const getFilesRetention: Operation = {
  name: "get_files_retention",
  description:
    "Reads how many years after the last day the company keeps the files of people who left, and how many people are past that now. Use it for \"when do we have to delete the files of people who left?\". The company set the number itself in Data and privacy: it is the company's rule, never what a law asks.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "none",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  handler: async () => {
    const { years, dueCount } = await hrisLeaverRetentionService.settings();
    return {
      yearsAfterLastDay: years,
      dueNow: dueCount,
      note: "Nothing is erased on its own: once people are due, an admin gets a task and erases them on that page.",
      link: "/settings/people/data-privacy",
    };
  },
};
