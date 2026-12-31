import * as React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

import type { AutomationDefinition, AutomationProblem, StepSpec } from "@/models/automations";
import { automationCatalogFixture, definitionFixture } from "@/test/fixtures/automationCatalog";
import { StepFields, placeholdersOf } from "./StepFields";

jest.mock("@/components/modules/automations/settings/conditions/chrome", () => jest.requireActual("@/test/automationPickersMock"));
jest.mock("@/components/ui/Combobox", () => jest.requireActual("@/test/automationPickersMock"));
jest.mock("@/components/ui/SearchableSelect", () => jest.requireActual("@/test/searchableSelectMock"));
jest.mock("@/components/hooks/useReferenceOptions", () => jest.requireActual("@/test/automationSettingsMocks").referenceOptions);
jest.mock("@/components/hooks/useUserFields", () => jest.requireActual("@/test/automationSettingsMocks").userFields);
jest.mock("@/components/auth/useAccess", () => jest.requireActual("@/test/automationSettingsMocks").access);
jest.mock("@/components/modules/forms/hooks", () => jest.requireActual("@/test/automationSettingsMocks").formsHooks);
jest.mock("@/components/audience/hooks/useAudienceFieldOptions", () => jest.requireActual("@/test/automationSettingsMocks").audienceFieldOptions);
jest.mock("@/components/audience/hooks/useSegmentResolve", () => jest.requireActual("@/test/automationSettingsMocks").segmentResolve);
jest.mock("@/components/hooks/useUser/useUser", () => jest.requireActual("@/test/automationSettingsMocks").user);
jest.mock("@/components/ui/UserPickerField/UserPickerField", () => jest.requireActual("@/test/automationSettingsMocks").userPicker);
jest.mock("@/components/modules/publicHolidays/data", () =>
  jest.requireActual("@/test/automationSettingsMocks").holidayCalendars);
jest.mock("@/components/modules/timeOff/data/useTimeOffPolicies", () =>
  jest.requireActual("@/test/automationSettingsMocks").timeOffPolicies);

jest.mock("@/components/modules/personalDocuments/hooks/useDocumentCategories", () => ({
  useDocumentCategories: () => ({ data: [{ id: "cat-contracts", name: "Contracts" }] }),
}));
jest.mock("@/components/modules/settings/modules/documentTemplates/hooks/useDocumentTemplates", () => ({
  useDocumentTemplates: () => ({
    isLoading: false,
    data: [{
      id: "tpl-1", name: "Employment contract", archivedAt: null, envelopeExpiryDays: 5, problems: [], signerNames: {},
      signers: [{ key: "guest", kind: "GUEST", order: 1 }],
      published: {
        number: 1, envelopeExpiryDays: 30, requiresQes: false,
        signers: [{ key: "employee", kind: "PERSON", order: 1 }, { key: "manager", kind: "MANAGER", order: 2 }],
      },
    }],
  }),
}));

const catalog = automationCatalogFixture();

/** The window as the editor holds it: the step in state, the last one handed out kept for the assertions. */
const renderStep = (initial: StepSpec, options: { definition?: AutomationDefinition; problems?: AutomationProblem[] } = {}) => {
  const seen: { step: StepSpec } = { step: initial };
  const Harness = () => {
    const [step, setStep] = React.useState(initial);
    const definition = options.definition ?? definitionFixture({ steps: [step] });
    return (
      <StepFields
        definition={definition}
        step={step}
        catalog={catalog}
        readOnly={false}
        problems={options.problems ?? []}
        onChange={(next) => {
          seen.step = next;
          setStep(next);
        }}
      />
    );
  };
  render(<Harness />);
  return seen;
};

describe("StepFields", () => {
  it("Send a notification: a role picked in Who gets it is a recipient, roles first in the list", () => {
    const seen = renderStep({ id: "s1", type: "NOTIFY", recipients: [], text: "" });
    fireEvent.focus(screen.getByRole("combobox", { name: "Who gets it" }));
    const list = screen.getByRole("listbox");
    const options = within(list).getAllByRole("option").map((o) => o.textContent);
    expect(options[0]).toContain("The person");
    expect(options.findIndex((o) => o?.includes("Admin"))).toBeLessThan(options.findIndex((o) => o?.includes("Aistė")));
    fireEvent.click(within(list).getByText("Their manager"));
    expect(seen.step.recipients).toEqual([{ kind: "MANAGER" }]);
    fireEvent.click(within(screen.getByRole("listbox")).getByText("Marta Nowak"));
    expect(seen.step.recipients).toEqual([{ kind: "MANAGER" }, { kind: "USER", userId: "u-marta" }]);
  });

  it("Send a notification: the message keeps its fields as {name} text", () => {
    renderStep({ id: "s1", type: "NOTIFY", recipients: [{ kind: "PERSON" }], text: "Hi {firstName}" });
    const message = screen.getByRole("textbox", { name: "Message" });
    expect(message.querySelector('[data-token="firstName"]')).toHaveTextContent("First name");
    expect(screen.getByText("Type / to insert a field")).toBeInTheDocument();
  });

  it("Create a task: the due days and the assignee", () => {
    const seen = renderStep({ id: "s1", type: "CREATE_TASK", title: "Book", assignee: null, dueDays: 7 });
    fireEvent.change(screen.getByRole("textbox", { name: "Due" }), { target: { value: "10" } });
    expect(seen.step.dueDays).toBe(10);
    fireEvent.focus(screen.getByRole("combobox", { name: "Assignee" }));
    fireEvent.click(within(screen.getByRole("listbox")).getByText("Their manager’s manager"));
    expect(seen.step.assignee).toEqual({ kind: "MANAGERS_MANAGER" });
    expect(screen.getByText("If there’s no one to assign, the step fails and the run tells you why.")).toBeInTheDocument();
  });

  it("Ask for approval: what happens with no answer, and the daily reminder", () => {
    const seen = renderStep({ id: "s1", type: "REQUEST_APPROVAL", assignee: { kind: "MANAGER" }, maxDays: 3, ifNoAnswer: "ASK_THEIR_MANAGER" });
    fireEvent.change(screen.getByLabelText("What happens then"), { target: { value: "DECLINE" } });
    expect(seen.step.ifNoAnswer).toBe("DECLINE");
    expect(screen.getByRole("option", { name: "Count as declined" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("switch", { name: "Remind them every day" }));
    expect(seen.step.remindDaily).toBe(true);
  });

  it("Wait until: with no task above, waiting for a task is disabled and says why", () => {
    const seen = renderStep({ id: "s1", type: "WAIT_UNTIL", until: "TASK_DONE", maxDays: 10, onTimeout: "STOP" });
    expect(screen.getByRole("radio", { name: /A task or signing from this run is done/ })).toBeDisabled();
    expect(screen.getByText("Add a “Create a task” or “Send for signature” step before this one.")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Field"), { target: { value: "attr:a-contact" } });
    expect(seen.step).toMatchObject({ until: "FIELD_FILLED", field: "attr:a-contact" });
  });

  it("Wait until: a signing step above it is offered as \"… is signed\", with what signed means", () => {
    const sign: StepSpec = { id: "g1", type: "SIGN_DOCUMENT", documents: ["tpl-1"], title: "Employment contract" };
    const wait: StepSpec = { id: "w1", type: "WAIT_UNTIL", until: "TASK_DONE", maxDays: 30, onTimeout: "STOP" };
    const seen = renderStep(wait, { definition: definitionFixture({ steps: [sign, wait] }) });
    fireEvent.change(screen.getByLabelText("Task"), { target: { value: "g1" } });
    expect(seen.step.taskStepId).toBe("g1");
    expect(screen.getByText(/Declined or canceled counts as not signed/)).toBeInTheDocument();
  });

  it("Send a form: the form, who gets it and the days to answer; a wait below offers it as answered", () => {
    const send: StepSpec = { id: "f1", type: "SEND_FORM", formId: null, assignee: { kind: "PERSON" }, dueDays: 7 };
    const wait: StepSpec = { id: "w1", type: "WAIT_UNTIL", until: "TASK_DONE", maxDays: 7, onTimeout: "STOP" };
    renderStep(send, { definition: definitionFixture({ steps: [send, wait] }) });
    expect(screen.getByLabelText("Form")).toBeInTheDocument();
    expect(screen.getByText("Who gets it")).toBeInTheDocument();
    expect(screen.getByLabelText("Time to answer")).toHaveValue("7");
    expect(screen.getAllByText("days")).toHaveLength(1);
    cleanup();
    const seen = renderStep(wait, { definition: definitionFixture({ steps: [{ ...send, formId: "form-1" }, wait] }) });
    expect(screen.getByRole("option", { name: "First month check-in is answered · from step 1" })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Task"), { target: { value: "f1" } });
    expect(seen.step.taskStepId).toBe("f1");
    cleanup();
    renderStep(wait, { definition: definitionFixture({ steps: [{ ...send, formId: "form-copy" }, wait] }) });
    expect(screen.getByRole("option", { name: "First month check-in (copy) is answered · from step 1" })).toBeInTheDocument();
  });

  it("Wait until: a task step above it is offered, and Stop and tell someone opens Tell", () => {
    const task: StepSpec = { id: "t1", type: "CREATE_TASK", title: "Book the review" };
    const wait: StepSpec = { id: "w1", type: "WAIT_UNTIL", until: "TASK_DONE", maxDays: 10, onTimeout: "STOP" };
    const seen = renderStep(wait, { definition: definitionFixture({ steps: [task, wait] }) });
    fireEvent.change(screen.getByLabelText("Task"), { target: { value: "t1" } });
    expect(seen.step.taskStepId).toBe("t1");
    expect(screen.getByRole("option", { name: "1 · Book the review" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Stop and tell someone" }));
    expect(seen.step.onTimeout).toBe("STOP_AND_TELL");
    expect(screen.getByRole("combobox", { name: "Tell" })).toBeInTheDocument();
  });

  it("Assign or remove: the action, what and which; a holiday calendar is not offered", () => {
    const seen = renderStep({ id: "s1", type: "ASSIGN", assignableType: null, assignableId: null });
    fireEvent.click(screen.getByRole("radio", { name: "Remove" }));
    expect(seen.step.type).toBe("UNASSIGN");
    const what = screen.getByLabelText("What");
    expect(within(what).queryByRole("option", { name: "Time-off policy" })).not.toBeInTheDocument();
    expect(within(what).queryByRole("option", { name: "Holiday calendar" })).not.toBeInTheDocument();
    fireEvent.change(what, { target: { value: "OFFICE" } });
    expect(seen.step).toMatchObject({ assignableType: "OFFICE", assignableId: null });
    const which = screen.getByLabelText("Which");
    const first = within(which).getAllByRole("option")[1] as HTMLOptionElement;
    fireEvent.change(which, { target: { value: first.value } });
    expect(seen.step).toMatchObject({ assignableType: "OFFICE", assignableId: first.value });
  });

  it("Grant a time-off policy: active policies A–Z, no draft, no group that changes with each person", () => {
    const seen = renderStep({ id: "s1", type: "GRANT_TIME_OFF_POLICY" });
    const policy = screen.getByLabelText("Policy");
    expect(within(policy).getAllByRole("option").map((o) => o.textContent)).toEqual(["-", "Parental leave", "Vacation"]);
    fireEvent.change(policy, { target: { value: "p-vac" } });
    expect(seen.step.policyId).toBe("p-vac");
    expect(screen.getByText("If they already have this policy, the step is skipped.")).toBeInTheDocument();
  });

  it("Start a review: the form and the due days", () => {
    const seen = renderStep({ id: "s1", type: "START_REVIEW", assignee: { kind: "MANAGER" }, dueDays: 14 });
    fireEvent.change(screen.getByLabelText("Review form"), { target: { value: "f-prob" } });
    expect(seen.step.formId).toBe("f-prob");
    fireEvent.change(screen.getByRole("textbox", { name: "Due" }), { target: { value: "21" } });
    expect(seen.step.dueDays).toBe(21);
  });

  it("Send for signature: one template, its name the step's title; who signs and the time from the template", () => {
    const seen = renderStep({ id: "s1", type: "SIGN_DOCUMENT" });
    fireEvent.change(screen.getByLabelText(/Template/), { target: { value: "tpl-1" } });
    expect(seen.step.documents).toEqual(["tpl-1"]);
    expect(seen.step.title).toBe("Employment contract");
    expect(screen.getByText("The person")).toBeInTheDocument();
    expect(screen.getByText("Their manager")).toBeInTheDocument();
    expect(screen.getByText("30 days")).toBeInTheDocument();
    expect(screen.getByText("from the template")).toBeInTheDocument();
    expect(screen.queryByText(/Not connected yet/)).not.toBeInTheDocument();
  });

  it("Send a survey: the survey's name", () => {
    const seen = renderStep({ id: "s1", type: "SEND_SURVEY" });
    fireEvent.change(screen.getByRole("textbox", { name: "Survey" }), { target: { value: "Pulse" } });
    expect(seen.step.survey).toBe("Pulse");
  });

  it("Split by a condition: the question, a new path, and Anyone else fixed last", () => {
    const seen = renderStep({ id: "s1", type: "SPLIT", question: "", paths: [{ id: "p1", name: "", condition: null, steps: [] }],
      otherwise: { id: "otherwise", name: "", steps: [] } });
    fireEvent.change(screen.getByRole("textbox", { name: "Question" }), { target: { value: "Which office are they in?" } });
    expect(seen.step.question).toBe("Which office are they in?");
    fireEvent.click(screen.getByRole("button", { name: "Add a path" }));
    expect(seen.step.paths).toHaveLength(2);
    // A new path is named "Path 2", ready to be renamed.
    expect(seen.step.paths?.[1]).toMatchObject({ id: "p2", name: "Path 2", steps: [] });
    expect(screen.getByText("Anyone else")).toBeInTheDocument();
    expect(screen.getByText("Each person goes down the first path they match, from the top.")).toBeInTheDocument();
  });

  it("Split by a condition: a path without a condition says what to add while the check holds a turn-on", () => {
    renderStep(
      { id: "s1", type: "SPLIT", question: "Which office?", paths: [{ id: "p1", name: "Vilnius", condition: null, steps: [] }],
        otherwise: { id: "otherwise", name: "", steps: [] } },
      { problems: [{ stepId: "s1", field: "paths", code: "AU00001", message: "say who takes the path Vilnius" }] },
    );
    expect(screen.getByText("Add a condition, or remove this path.")).toBeInTheDocument();
  });

  it("If it fails: stop and tell the owner by default; Skip names the Wait until that is skipped with it", () => {
    const task: StepSpec = { id: "t1", type: "CREATE_TASK", title: "Book the review" };
    const wait: StepSpec = { id: "w1", type: "WAIT_UNTIL", until: "TASK_DONE", taskStepId: "t1", maxDays: 10 };
    const seen = renderStep(task, { definition: definitionFixture({ steps: [task, wait] }) });
    expect(screen.getByRole("radio", { name: /Stop and tell the owner/ })).toBeChecked();
    expect(screen.queryByText(/Step 2 waits for this task/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: /Skip it and go on/ }));
    expect(seen.step.ifFails).toBe("SKIP");
    expect(screen.getByText("Step 2 waits for this task. If this step is skipped, step 2 is skipped too.")).toBeInTheDocument();
  });

  it("If it fails: not offered on a wait or a split", () => {
    renderStep({ id: "w1", type: "WAIT_UNTIL", until: "FIELD_FILLED", field: "hireDate", maxDays: 10 });
    expect(screen.queryByText("If it fails")).not.toBeInTheDocument();
  });

  it("a wait offers the fields the catalogue says, in its order, then the company's own", () => {
    renderStep({ id: "w1", type: "WAIT_UNTIL", until: "FIELD_FILLED", field: "sys:hire_date", maxDays: 10 });
    const offered = within(screen.getByLabelText("Field")).getAllByRole("option").map((o) => o.textContent);
    expect(offered.filter(Boolean)).toEqual(expect.arrayContaining(["Start date", "Date of birth", "Emergency contact"]));
    expect(offered.indexOf("Legal entity")).toBeLessThan(offered.indexOf("Department"));
    expect(offered).not.toContain("Team");
  });

  it("When: Later opens a day after the step before at 09:00, and Right away keeps it", () => {
    const seen = renderStep({ id: "s1", type: "NOTIFY", recipients: [{ kind: "PERSON" }], text: "Hi" });
    fireEvent.click(screen.getByRole("radio", { name: "Later" }));
    expect(seen.step.when).toEqual({ mode: "LATER", days: 1, direction: "AFTER", countedFrom: "PREVIOUS_STEP", at: "09:00" });
    fireEvent.click(screen.getByRole("radio", { name: "Before" }));
    fireEvent.change(screen.getByLabelText("Counted from"), { target: { value: "HIRE_DATE" } });
    expect(seen.step.when).toMatchObject({ direction: "BEFORE", countedFrom: "HIRE_DATE" });
    fireEvent.click(screen.getByRole("radio", { name: "Right away" }));
    expect(seen.step.when).toMatchObject({ mode: "RIGHT_AWAY", direction: "BEFORE", countedFrom: "HIRE_DATE" });
  });

  it("Only if: Add a condition opens the builder, and a complete condition is the step's segment", () => {
    const seen = renderStep({ id: "s1", type: "NOTIFY", recipients: [{ kind: "PERSON" }], text: "Hi" });
    fireEvent.click(screen.getByRole("button", { name: "Add a condition" }));
    fireEvent.change(screen.getByLabelText("Field"), { target: { value: "sys:office" } });
    fireEvent.change(screen.getByLabelText("Value"), { target: { value: "o-vil" } });
    expect(seen.step.condition).toEqual({ filters: [{ field: "sys:office", op: "eq", value: "o-vil" }], excludeUserIds: [] });
  });

  it("a problem shows under its field, worded by this part", () => {
    renderStep(
      { id: "s1", type: "REQUEST_APPROVAL", assignee: null, maxDays: 3 },
      { problems: [{ stepId: "s1", field: "assignee", code: "AU00004", message: "choose who approves" }] },
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Choose who approves, like “Their manager”.");
  });

  it("offers a holiday's name and date only after a holiday trigger", () => {
    const catalog = automationCatalogFixture();
    const holiday = placeholdersOf(definitionFixture({ trigger: { type: "PUBLIC_HOLIDAY", days: 5, direction: "BEFORE" } }), catalog);
    expect(holiday).toEqual(expect.arrayContaining(["holidayName", "holidayDate"]));
    expect(placeholdersOf(definitionFixture(), catalog)).not.toContain("holidayName");
  });
});
