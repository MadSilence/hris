import { hrisApiFormsService } from "@/api/modules/forms/services";
import { cut, type Operation } from "../operation";

/** The company's forms, as the Forms page lists them. */
export const listForms: Operation<Record<string, never>> = {
  name: "list_forms",
  description:
    "Lists the company's forms (questionnaires and surveys HR sends to people): each with its name, category, how many questions " +
    "it asks, how many times it was sent and its link. Archived forms are not in it. Use list_form_sendings for who was asked and how many answered.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "none",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  handler: async () => {
    const forms = await hrisApiFormsService.list();
    return cut(
      forms.map((f) => ({ formId: f.id, name: f.name, category: f.category, questionCount: f.questionCount, timesSent: f.timesSent, link: `/forms/${f.id}` })),
    );
  },
};
