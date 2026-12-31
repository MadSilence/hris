import { hrisApiFormsService } from "@/api/modules/forms/services";
import { cut, type Operation } from "../operation";

/** Every time a form was sent, newest first, as the Sent tab lists them. */
export const listFormSendings: Operation<{ formId?: string; open?: boolean }> = {
  name: "list_form_sendings",
  description:
    "Lists the times forms were sent, newest first: each with its name, to whom (everyone, one person or a group), how many people " +
    "were asked and how many answered, the due date, when it was sent and closed, and whether it is anonymous. Narrow it to one " +
    "form with formId, or to the ones still taking answers with open: true.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: { formId: { type: "string", format: "uuid" }, open: { type: "boolean" } },
    additionalProperties: false,
  },
  handler: async ({ formId, open }) => {
    const rows = (await hrisApiFormsService.sendings())
      .filter((r) => !formId || r.formId === formId)
      .filter((r) => open === undefined || (r.closedAt === null) === open);
    return cut(
      rows.map((r) => ({
        sendingId: r.id,
        formId: r.formId,
        name: r.name,
        to: r.to,
        person: r.person?.name ?? null,
        group: r.label,
        recipients: r.recipients,
        answered: r.answered,
        dueOn: r.dueOn,
        sentAt: r.sentAt,
        closedAt: r.closedAt,
        anonymous: r.anonymous,
        fromProcess: r.fromProcess,
      })),
    );
  },
};
