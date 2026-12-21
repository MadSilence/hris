import { validateArgs } from "../validate";
import { draftTemplate, templateDraftOf, type TemplateDraftCard } from "./draftTemplate";

type Drafted = { template: TemplateDraftCard };
const run = (args: Parameters<typeof draftTemplate.handler>[0]) =>
  draftTemplate.handler(args) as Promise<Drafted | { error: { message: string } }>;

describe("draft_lifecycle_template", () => {
  it("tidies what the model wrote and puts the tasks in the order of their days", async () => {
    const result = (await run({
      type: "ONBOARDING",
      name: "  Onboarding   · Engineering ",
      tasks: [
        { title: "Check-in", day: 30, who: "MANAGER", team: "ignored" },
        { title: " Order a  laptop ", day: -5, who: "OTHER", team: " IT " },
        { title: "  ", day: 0, who: "BUDDY" },
      ],
    })) as Drafted;
    expect(result.template).toEqual({
      type: "ONBOARDING",
      name: "Onboarding · Engineering",
      description: null,
      tasks: [
        { title: "Order a laptop", day: -5, who: "OTHER", team: "IT", kind: "TODO", description: null },
        { title: "Check-in", day: 30, who: "MANAGER", team: null, kind: "TODO", description: null },
      ],
    });
    expect(templateDraftOf(result)).toEqual(result.template);
  });

  it("asks back for a template with no name or no tasks, and for a buddy in an offboarding", async () => {
    expect(await run({ type: "ONBOARDING", name: " ", tasks: [{ title: "Hi", day: 0, who: "BUDDY" }] })).toHaveProperty("error");
    expect(await run({ type: "ONBOARDING", name: "X", tasks: [] })).toHaveProperty("error");
    expect(await run({ type: "OFFBOARDING", name: "X", tasks: [{ title: "Say goodbye", day: 0, who: "BUDDY" }] })).toEqual({
      error: expect.objectContaining({ message: expect.stringContaining("an offboarding has none") }),
    });
  });

  it("offers only the task types a draft can finish, and whole days", () => {
    const base = { type: "ONBOARDING", name: "X" };
    expect(validateArgs(draftTemplate.inputSchema, { ...base, tasks: [{ title: "Sign", day: 0, who: "NEW_PERSON", kind: "SIGN" }] })).toMatch(/must be one of/);
    expect(validateArgs(draftTemplate.inputSchema, { ...base, tasks: [{ title: "Half", day: 0.5, who: "MANAGER" }] })).not.toBeNull();
  });

  it("is what the loop draws as a template card, and nothing else is", () => {
    expect(templateDraftOf({ error: { message: "no" } })).toBeNull();
    expect(templateDraftOf({ template: { name: "x", type: "OTHER", tasks: [] } })).toBeNull();
  });
});
