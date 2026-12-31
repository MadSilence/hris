import { hrisApiFormsService } from "@/api/modules/forms/services";
import type { Answer } from "@/models/forms";
import { type Operation } from "../operation";

const SAMPLES = 20;

/** One sending's answers summed up per question, as its Summary tab shows them. */
export const getFormAnswers: Operation<{ sendingId: string }> = {
  name: "get_form_answers",
  description:
    "Sums up the answers to one sending of a form, question by question: counts for yes/no and choices, the average of a scale or " +
    "number, the lowest and highest, and a few written answers. An anonymous sending never says who answered — do not guess. " +
    "When fewer people answered than the anonymity minimum, the answers are held back and heldBack is true.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "unread",
  inputSchema: {
    type: "object",
    properties: { sendingId: { type: "string", format: "uuid" } },
    required: ["sendingId"],
    additionalProperties: false,
  },
  handler: async ({ sendingId }) => {
    const [sending, summary] = await Promise.all([hrisApiFormsService.sending(sendingId), hrisApiFormsService.summary(sendingId)]);
    const anonymous = sending.row.anonymous;
    // The server already sends no person on an anonymous answer; a name here would be the one place it leaks.
    const who = (person: { name: string } | null) => (anonymous ? null : (person?.name ?? null));
    return {
      name: sending.row.name,
      anonymous,
      recipients: sending.row.recipients,
      answered: sending.row.answered,
      closedAt: sending.row.closedAt,
      heldBack: summary.heldBack,
      minimum: summary.minimum,
      questions: summary.questions.map((q) => ({
        label: q.label,
        type: q.type,
        answers: q.answers,
        counts: q.counts,
        average: q.average,
        lowest: q.lowest,
        highest: q.highest,
        samples: q.samples?.slice(0, SAMPLES).map((s) => ({ person: who(s.person), value: s.value as Answer })) ?? null,
      })),
    };
  },
};
