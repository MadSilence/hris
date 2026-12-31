/**
 * @jest-environment node
 */
const list = jest.fn();
const sendings = jest.fn();
const sending = jest.fn();
const summary = jest.fn();
jest.mock("@/api/modules/forms/services", () => ({
  hrisApiFormsService: {
    list: (...a: unknown[]) => list(...a),
    sendings: (...a: unknown[]) => sendings(...a),
    sending: (...a: unknown[]) => sending(...a),
    summary: (...a: unknown[]) => summary(...a),
  },
}));

import { runOperation } from "../registry";

const SENDING = "22222222-2222-4222-8222-222222222222";
const FORM = "33333333-3333-4333-8333-333333333333";
const anna = { id: "u1", name: "Anna Berg", avatarUrl: null, jobTitle: null, team: null };

const row = (over: Record<string, unknown>) => ({
  id: SENDING, formId: FORM, name: "Pulse", repeated: false, look: {}, to: "EVERYONE", person: null, label: null,
  recipients: 5, answered: 3, dueOn: null, sentAt: "2026-12-01T09:00:00Z", closedAt: null, anonymous: false,
  remindable: 2, fromProcess: false, ...over,
});

const answers = (anonymous: boolean) => {
  sending.mockResolvedValue({ row: row({ anonymous }), waiting: 2, message: null, mayRead: true });
  summary.mockResolvedValue({
    heldBack: false,
    minimum: 3,
    questions: [{ questionId: "q", type: "LONG_TEXT", label: "Anything else?", answers: 1, counts: null, average: null,
      lowest: null, highest: null, samples: [{ person: anna, value: "More plants" }] }],
  });
  return runOperation("panel", "get_form_answers", { sendingId: SENDING }) as Promise<{
    questions: { samples: { person: string | null; value: unknown }[] }[];
  }>;
};

describe("forms read tools", () => {
  it("lists forms without their look", async () => {
    list.mockResolvedValue([{ id: FORM, name: "Pulse", category: "FEEDBACK", look: {}, questionCount: 4, timesSent: 2, updatedAt: "x" }]);
    const out = (await runOperation("panel", "list_forms", {})) as { items: Record<string, unknown>[] };
    expect(out.items).toEqual([{ formId: FORM, name: "Pulse", category: "FEEDBACK", questionCount: 4, timesSent: 2, link: `/forms/${FORM}` }]);
  });

  it("narrows sendings to the open ones of one form", async () => {
    sendings.mockResolvedValue([row({}), row({ id: "closed", closedAt: "2026-12-05T00:00:00Z" }), row({ id: "other", formId: "f2" })]);
    const out = (await runOperation("panel", "list_form_sendings", { formId: FORM, open: true })) as { items: { sendingId: string }[] };
    expect(out.items.map((i) => i.sendingId)).toEqual([SENDING]);
  });

  it("names who wrote an answer on a named sending", async () => {
    expect((await answers(false)).questions[0].samples[0].person).toBe("Anna Berg");
  });

  it("never names who wrote an anonymous answer, whatever the server sent", async () => {
    const out = await answers(true);
    expect(out.questions[0].samples[0]).toEqual({ person: null, value: "More plants" });
  });
});
