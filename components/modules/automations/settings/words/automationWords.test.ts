import { translatorFor } from "@/test/nextIntl";
import type { StepSpec } from "@/models/automations";
import { definitionFixture } from "@/test/fixtures/automationCatalog";
import { automationWords, type AutomationsTranslator, type NameBook } from "./automationWords";
import type { SettingsTranslator } from "../parts/problems";

const names: NameBook = {
  role: (id) => (id === "r-hr" ? "Admin" : null),
  policy: (id) => (id === "p-vac" ? "Vacation" : null),
  calendar: (id) => (id === "c-lt" ? "Lithuania" : null),
  form: (id) => (id === "f-prob" ? "Probation review" : null),
  sentForm: (id) => (id === "form-1" ? "First month check-in" : null),
  processTemplate: () => null,
  dateAttribute: (id) => (id === "a-visa" ? "Visa expires" : null),
  changeableField: (v) => (v === "office" ? "Office" : v ?? null),
  assignable: (_type, id) => (id === "d-eng" ? "Engineering" : null),
  person: (id) => (id === "u-anna" ? "Anna Petrova" : null),
  fieldLabel: (f) => (f === "sys:office" ? "Office" : null),
  filterValue: (f) => (f.value === "o-vil" ? "Vilnius" : f.value ?? ""),
  fillable: (f) => (f === "attr:a-contact" ? "Emergency contact" : f ?? ""),
  placeholder: (n) => (n === "firstName" ? "First name" : n),
  eventField: (n) => (n === "days" ? "Days" : n),
  eventValue: (v) => v,
};

const words = automationWords({
  t: translatorFor("automationsSettings") as unknown as SettingsTranslator,
  tA: translatorFor("automations") as unknown as AutomationsTranslator,
  names,
  date: (iso) => iso,
  list: (items) => new Intl.ListFormat("en", { type: "conjunction" }).format(items),
  weekday: (d) => ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][d],
  dayOfMonth: (m, d) => `${d} ${["", "January", "February", "March"][m] ?? m}`,
});

const nb = (s: string) => s.replace(/ /g, " ");

describe("the words of an automation", () => {
  it("names an approval by who approves and what happens with no answer", () => {
    const step: StepSpec = { id: "s1", type: "REQUEST_APPROVAL", assignee: { kind: "MANAGER" }, maxDays: 3, ifNoAnswer: "ASK_THEIR_MANAGER" };
    expect(words.stepKind(step)).toBe("Ask for approval");
    expect(words.stepTitle(step)).toBe("Their manager approves");
    expect(nb(words.stepSubtitle(step) ?? "")).toBe("No answer in 3 days: ask their manager");
  });

  it("reads a field in any titled step as the editor's word for it, never its key", () => {
    expect(words.stepTitle({ id: "d1", type: "SIGN_DOCUMENT", title: "Contract for {firstName}" })).toBe("Contract for First name");
    expect(words.stepTitle({ id: "q1", type: "SPLIT", question: "Where does {firstName} work?" })).toBe("Where does First name work?");
    expect(words.stepTitle({ id: "v1", type: "SEND_SURVEY", survey: "{firstName}'s pulse" })).toBe("First name's pulse");
    const wait: StepSpec = { id: "w1", type: "WAIT_UNTIL", until: "TASK_DONE", taskStepId: "d1" };
    expect(
      words.stepTitle(wait, { steps: [{ id: "d1", type: "SIGN_DOCUMENT", title: "Contract for {firstName}" }, wait] }),
    ).toBe("Contract for First name is signed");
  });

  it("names a task by its title, its assignee and due date, and its timing and condition", () => {
    const step: StepSpec = {
      id: "s1",
      type: "CREATE_TASK",
      title: "Book the review with {firstName}",
      assignee: { kind: "MANAGER" },
      dueDays: 7,
      when: { mode: "LATER", days: 80, direction: "AFTER", countedFrom: "HIRE_DATE" },
      condition: { filters: [{ field: "sys:office", op: "eq", value: "o-vil" }], excludeUserIds: [] },
    };
    expect(words.stepTitle(step)).toBe("Book the review with First name");
    expect(nb(words.stepSubtitle(step) ?? "")).toBe(
      "For their manager · due in 7 days · 80 days after the hire date · only if Office is Vilnius",
    );
  });

  it("adds a step's time of day when it is not the default", () => {
    const later = (at?: string): StepSpec => ({
      id: "s1",
      type: "NOTIFY",
      recipients: [{ kind: "MANAGER" }],
      when: { mode: "LATER", days: 3, direction: "AFTER", countedFrom: "HIRE_DATE", ...(at ? { at } : {}) },
    });
    expect(nb(words.stepSubtitle(later("10:00")) ?? "")).toContain("3 days after the hire date, at 10:00");
    expect(nb(words.stepSubtitle(later("09:00")) ?? "")).not.toContain("09:00");
    expect(nb(words.stepSubtitle(later()) ?? "")).not.toContain(", at");
  });

  it("names a notification by its recipients, and a wait by what it waits for", () => {
    expect(words.stepTitle({ id: "s1", type: "NOTIFY", recipients: [{ kind: "ROLE", roleId: "r-hr" }, { kind: "MANAGER" }] })).toBe(
      "Tell Admin and their manager",
    );
    const wait: StepSpec = { id: "s2", type: "WAIT_UNTIL", until: "TASK_DONE", maxDays: 10, onTimeout: "STOP_AND_TELL", tell: [{ kind: "ROLE", roleId: "r-hr" }] };
    expect(words.stepTitle(wait)).toBe("The task is done");
    // A wait on a signing says so, by the document's title or as "the document".
    const signing = (title: string | null): StepSpec[] => [
      { id: "d1", type: "SIGN_DOCUMENT", title },
      { ...wait, taskStepId: "d1" },
    ];
    expect(words.stepTitle({ ...wait, taskStepId: "d1" }, { steps: signing("Offer letter") })).toBe("Offer letter is signed");
    expect(words.stepTitle({ ...wait, taskStepId: "d1" }, { steps: signing(null) })).toBe("The document is signed");
    expect(words.stepTitle({ ...wait, taskStepId: "t1" }, { steps: [{ id: "t1", type: "CREATE_TASK", title: "Book" }, wait] })).toBe(
      "The task is done",
    );
    expect(nb(words.stepSubtitle(wait) ?? "")).toBe("At most 10 days, then stop and tell Admin");
    expect(words.stepTitle({ id: "s3", type: "WAIT_UNTIL", until: "FIELD_FILLED", field: "attr:a-contact" })).toBe("Emergency contact is filled");
  });

  it("names an assignment by what changes with each person, and a split by its paths", () => {
    expect(words.stepTitle({ id: "s1", type: "ASSIGN", assignableType: "PUBLIC_HOLIDAY_CALENDAR", relation: "OFFICE_CALENDAR" })).toBe(
      "Their office’s calendar",
    );
    const split: StepSpec = { id: "s2", type: "SPLIT", question: "Which office are they in?", paths: [{ id: "p1", name: "Warsaw", steps: [] }, { id: "p2", name: "Vilnius", steps: [] }] };
    expect(words.stepTitle(split)).toBe("Which office are they in?");
    expect(nb(words.stepSubtitle(split) ?? "")).toBe("3 paths");
  });

  it("titles a trigger and its second line", () => {
    expect(nb(words.triggerTitle({ type: "DATE_OFFSET", field: "PROBATION_END", days: 14, direction: "BEFORE" }))).toBe(
      "14 days before the end of probation",
    );
    expect(words.triggerSubtitle({ type: "DATE_OFFSET", field: "PROBATION_END", days: 14, direction: "BEFORE" })).toBe("Every person, once");
    expect(words.triggerTitle({ type: "FIELD_CHANGED", field: "office" })).toBe("Office changes");
    expect(words.triggerSubtitle({ type: "FIELD_CHANGED", field: "office" })).toBe("From any office to any office");
    expect(words.triggerTitle({ type: "SCHEDULE", frequency: "MONTHLY", dayOfMonth: 15, at: "09:00" })).toBe("15th of every month, 09:00");
    expect(words.triggerTitle({ type: "SCHEDULE", frequency: "WEEKLY", weekdays: [1, 4], at: "09:00" })).toBe("Every Monday and Thursday, 09:00");
    expect(nb(words.triggerSubtitle({
      type: "EVENT",
      event: "TIME_OFF_REQUESTED",
      eventConditions: { kind: "ALL", children: [{ kind: "MATCH", field: "days", op: "gt", value: "10" }] },
    }) ?? "")).toBe("Days more than 10");
    expect(words.triggerTitle({ type: "EVENT", event: "PROCESS_COMPLETED", process: "ANY_ONBOARDING" })).toBe("An onboarding is completed");
  });

  it("reads the whole automation as one sentence, each step's words marked with its id", () => {
    const definition = definitionFixture({
      trigger: { type: "DATE_OFFSET", field: "PROBATION_END", days: 14, direction: "BEFORE" },
      steps: [
        { id: "s1", type: "CREATE_TASK", title: "Book", assignee: { kind: "MANAGER" } },
        { id: "s2", type: "WAIT_UNTIL", until: "TASK_DONE" },
        { id: "s3", type: "NOTIFY", recipients: [{ kind: "ROLE", roleId: "r-hr" }] },
      ],
    });
    const parts = words.sentence(definition);
    expect(nb(parts.map((p) => p.text).join(""))).toBe(
      "When the end of probation is 14 days away, noddo gives their manager a task, then waits until the task is done and tells Admin.",
    );
    expect(parts.filter((p) => p.stepId).map((p) => p.stepId)).toEqual(["s1", "s2", "s3"]);
    expect(parts.find((p) => p.stepId === "s3")?.chip).toBe(true);
  });

  it("puts a time-off trigger's conditions in the sentence, as their own chip", () => {
    const definition = definitionFixture({
      trigger: {
        type: "EVENT",
        event: "TIME_OFF_REQUESTED",
        eventConditions: { kind: "ALL", children: [{ kind: "MATCH", field: "days", op: "gt", value: "10" }] },
      },
      steps: [{ id: "s1", type: "NOTIFY", recipients: [{ kind: "ROLE", roleId: "r-hr" }] }],
    });
    const parts = words.sentence(definition);
    expect(nb(parts.map((p) => p.text).join(""))).toBe("When time off is requested where Days more than 10, noddo tells Admin.");
    expect(parts.find((p) => p.text === "Days more than 10")?.chip).toBe(true);
    // No conditions, no "where".
    const bare = words.sentence({ ...definition, trigger: { type: "EVENT", event: "TIME_OFF_REQUESTED" } });
    expect(nb(bare.map((p) => p.text).join(""))).toBe("When time off is requested, noddo tells Admin.");
  });

  it("says in the sentence that a wait on a signing waits until the document is signed", () => {
    const definition = definitionFixture({
      trigger: { type: "DATE_OFFSET", field: "PROBATION_END", days: 14, direction: "BEFORE" },
      steps: [
        { id: "d1", type: "SIGN_DOCUMENT", title: "Offer letter" },
        { id: "s2", type: "WAIT_UNTIL", until: "TASK_DONE", taskStepId: "d1" },
      ],
    });
    const text = nb(words.sentence(definition).map((p) => p.text).join(""));
    expect(text).toContain("waits until Offer letter is signed");
    expect(text).not.toContain("the task is done");
  });

  it("reads a Send a form step and the wait for its answer in the card and the sentence", () => {
    const send: StepSpec = { id: "f1", type: "SEND_FORM", formId: "form-1", assignee: { kind: "PERSON" }, dueDays: 7 };
    const wait: StepSpec = { id: "w1", type: "WAIT_UNTIL", until: "TASK_DONE", taskStepId: "f1", maxDays: 7, onTimeout: "STOP" };
    const definition = definitionFixture({
      trigger: { type: "DATE_OFFSET", field: "HIRE_DATE", days: 30, direction: "AFTER" },
      steps: [send, wait],
    });
    expect(words.stepTitle(send)).toBe("First month check-in");
    expect(nb(words.stepSubtitle(send) ?? "")).toBe("The person · 7 days to answer");
    expect(words.stepTitle(wait, definition)).toBe("The form is answered");
    const text = nb(words.sentence(definition).map((p) => p.text).join(""));
    expect(text).toContain("sends First month check-in");
    expect(text).toContain("waits until it’s answered");
  });

  it("puts grey placeholders in the sentence before anything is picked", () => {
    const parts = words.sentence(definitionFixture({ trigger: null, steps: [] }));
    expect(parts.filter((p) => p.placeholder).map((p) => p.text)).toEqual(["something happens", "does the steps"]);
  });

  it("names a picked person in a card's title, counts several, and says 'a person' while the name is unknown", () => {
    const tell = (userIds: string[]): StepSpec => ({
      id: "n",
      type: "NOTIFY",
      recipients: userIds.map((userId) => ({ kind: "USER" as const, userId })),
      text: "Hi",
    });
    expect(words.stepTitle(tell(["u-anna"]))).toContain("Anna Petrova");
    expect(words.stepTitle(tell(["u-unknown"]))).toContain("a person");
    expect(words.stepTitle(tell(["u-anna", "u-unknown"]))).not.toContain("Anna Petrova");
  });

  it("says a holiday trigger as the holiday it counts from", () => {
    expect(nb(words.triggerTitle({ type: "PUBLIC_HOLIDAY", days: 5, direction: "BEFORE" }))).toBe("5 days before a public holiday");
    expect(words.triggerTitle({ type: "PUBLIC_HOLIDAY", direction: "ON" })).toBe("On a public holiday");
    expect(words.triggerSubtitle({ type: "PUBLIC_HOLIDAY", days: 5, direction: "BEFORE" })).toBe(
      "Each person, on the holidays of their own calendar",
    );
    const parts = words.sentence({ ...definitionFixture(), trigger: { type: "PUBLIC_HOLIDAY", days: 2, direction: "AFTER" } });
    expect(nb(parts.map((p) => p.text).join(""))).toContain("2 days have passed since a public holiday");
  });
});
