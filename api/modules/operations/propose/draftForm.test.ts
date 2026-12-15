import { validateArgs } from "../validate";
import { draftForm, formDraftOf, type FormDraftCard } from "./draftForm";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type Drafted = { form: FormDraftCard; note: string };
const run = (args: Parameters<typeof draftForm.handler>[0]) => draftForm.handler(args) as Promise<Drafted | { error: { message: string } }>;

describe("draft_form", () => {
  it("tidies what the model wrote: trimmed words, choices without blanks or repeats, required unless said, an id each", async () => {
    const result = (await run({
      name: "  Welcome   survey ",
      category: "ONBOARDING",
      description: "  ",
      questions: [
        { label: " What name do you go by? ", type: "SHORT_TEXT" },
        { label: "T-shirt size", type: "SINGLE_CHOICE", options: [" S ", "", "M", "S", "  "] },
        { label: "   ", type: "LONG_TEXT" },
        { label: "Anything else?", type: "LONG_TEXT", required: false, description: " Optional " },
      ],
    })) as Drafted;
    expect(result.form).toMatchObject({ name: "Welcome survey", description: null, category: "ONBOARDING" });
    expect(result.form.questions).toEqual([
      expect.objectContaining({ label: "What name do you go by?", type: "SHORT_TEXT", required: true, description: null }),
      expect.objectContaining({ label: "T-shirt size", type: "SINGLE_CHOICE", options: ["S", "M"], required: true }),
      expect.objectContaining({ label: "Anything else?", required: false, description: "Optional" }),
    ]);
    expect(result.form.questions.every((q) => UUID.test(q.id))).toBe(true);
    expect(new Set(result.form.questions.map((q) => q.id)).size).toBe(3);
  });

  it("gives a scale its style: numbers keep their end labels, stars have none", async () => {
    const result = (await run({
      name: "Pulse",
      category: "FEEDBACK",
      questions: [
        { label: "How are you?", type: "SCALE", scaleLow: " Low ", scaleHigh: "High" },
        { label: "Rate the week", type: "SCALE", scaleStyle: "STARS", scaleLow: "Bad" },
      ],
    })) as Drafted;
    expect(result.form.questions[0].scale).toEqual({ style: "NUMBERS", low: "Low", high: "High" });
    expect(result.form.questions[1].scale).toEqual({ style: "STARS", low: null, high: null });
  });

  it("asks back for a choice with fewer than two options, and for a form with nothing to ask", async () => {
    expect(await run({ name: "X", category: "EVENTS", questions: [{ label: "Pick", type: "MULTIPLE_CHOICE", options: ["One", " "] }] })).toEqual({
      error: expect.objectContaining({ message: expect.stringContaining("at least two options") }),
    });
    expect(await run({ name: "X", category: "EVENTS", questions: [{ label: " ", type: "SHORT_TEXT" }] })).toHaveProperty("error");
    expect(await run({ name: "  ", category: "EVENTS", questions: [{ label: "Hi", type: "SHORT_TEXT" }] })).toHaveProperty("error");
  });

  it("never offers a profile field question, a file question or a condition: each is the editor's to add", () => {
    const base = { name: "X", category: "PERSONAL" };
    expect(validateArgs(draftForm.inputSchema, { ...base, questions: [{ label: "Office", type: "PROFILE_FIELD" }] })).toMatch(/must be one of/);
    expect(validateArgs(draftForm.inputSchema, { ...base, questions: [{ label: "Your CV", type: "FILE" }] })).toMatch(/must be one of/);
    expect(validateArgs(draftForm.inputSchema, { ...base, questions: [{ label: "Office", type: "SHORT_TEXT", condition: {} }] })).toMatch(/Unknown argument/);
    expect(validateArgs(draftForm.inputSchema, { ...base, category: "OTHER", questions: [] })).toMatch(/must be one of/);
  });

  it("refuses a file question that slips past the schema, and draws none from an older answer", async () => {
    const file = { label: "Your CV", type: "FILE" } as unknown as Parameters<typeof draftForm.handler>[0]["questions"][number];
    expect(await run({ name: "Joiner", category: "ONBOARDING", questions: [file] })).toHaveProperty("error");
    const card = formDraftOf({ form: { name: "Joiner", category: "ONBOARDING", questions: [
      { id: "q1", type: "SHORT_TEXT", label: "Name", required: true },
      { id: "q2", type: "FILE", label: "Your CV", required: true },
    ] } });
    expect(card?.questions.map((q) => q.type)).toEqual(["SHORT_TEXT"]);
  });

  it("is what the loop draws as a form card, and nothing else is", async () => {
    const result = await run({ name: "Pulse", category: "FEEDBACK", questions: [{ label: "How are you?", type: "SHORT_TEXT" }] });
    expect(formDraftOf(result)).toEqual((result as Drafted).form);
    expect(formDraftOf({ error: { message: "no" } })).toBeNull();
    expect(formDraftOf({ agent: { name: "x" } })).toBeNull();
    expect(formDraftOf({ form: { name: "x", category: "OTHER", questions: [] } })).toBeNull();
  });
});
