import { reportKind } from "@/api/modules/proposals/kinds";
import { REPORT_PROPERTIES } from "../read";
import { healthRefusal } from "../read/reportHealth";
import { proposing } from "./proposing";

export const proposeReport = proposing(reportKind, {
  health: "switched",
  // The card carries a few of the figures, and the model reads the card.
  refuse: healthRefusal,
  description:
    "Proposes saving a report under a name, and shows it as a card with a few of its figures. The person opens it in the report editor and saves it there — never say Apply. The definition is the one run_report takes — measures and fields from list_report_fields — so run it with run_report first. A saved report is read again later: give \"the last 30 days\" or \"this year\" as moving dates (from TODAY-P29D, from START_OF_THIS_YEAR, to TODAY), and days of the calendar only when the person named them.",
  inputSchema: {
    type: "object",
    properties: {
      name: { type: "string", maxLength: 200 },
      description: { type: "string", maxLength: 1000 },
      ...REPORT_PROPERTIES,
    },
    required: ["name", "measures"],
    additionalProperties: false,
  },
});
