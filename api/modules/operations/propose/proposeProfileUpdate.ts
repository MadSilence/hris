import { profileUpdateKind } from "@/api/modules/proposals/kinds";
import { proposing } from "./proposing";

export const proposeProfileUpdate = proposing(profileUpdateKind, {
  health: "none",
  description:
    "Proposes changing fields on one person's profile, and shows it as a card with each field's current and new value. Nothing changes until the person presses Apply. personId from search_people; field keys from list_people_fields — the name, preferred name, pronouns (SHE, HE, THEY), hire date, probation end, date of birth, manager (a personId) and custom fields with one value (a choice field takes its option id, a checkbox true or false). An empty value clears a field. Department, team, office, legal entity and job go through propose_assignment.",
  inputSchema: {
    type: "object",
    properties: {
      personId: { type: "string", format: "uuid" },
      changes: {
        type: "array",
        maxItems: 10,
        items: {
          type: "object",
          properties: {
            field: { type: "string", maxLength: 100, description: "A field key from list_people_fields, e.g. sys:hire_date." },
            value: { type: "string", maxLength: 2000, description: "The new value; dates as YYYY-MM-DD." },
          },
          required: ["field", "value"],
          additionalProperties: false,
        },
      },
    },
    required: ["personId", "changes"],
    additionalProperties: false,
  },
});
