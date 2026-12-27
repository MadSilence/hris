import type { ComponentProps } from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import {
  buildUpdatePolicyRequest,
  defaultPolicyWizardValues,
  PolicyWizardModal,
} from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/wizard";
import { ActionError } from "@/lib/errors/ActionError";

const values = { ...defaultPolicyWizardValues, name: "Annual Leave", yearlyQuota: "20" };

jest.mock("@/components/modules/settings/modules/general/companyProfile/hooks/useCompanySettings", () => ({
  useCompanySettings: () => ({ data: { dailyNormMinutes: 480 } }),
}));
// The other policies' colours: what the picker marks "In use" and what a new policy skips.
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies", () => ({
  useTimeOffPolicies: () => ({
    data: [
      { id: "p1", name: "Annual Leave", color: "berry" },
      { id: "p2", name: "Sick Leave", color: "plum" },
    ],
  }),
}));
jest.mock("./useDaysExample", () => ({ useDaysExample: () => null }));
jest.mock("./ProbationPeople", () => ({ ProbationPeople: () => null }));
jest.mock("../../hooks/useTimeOffPolicyChangeImpact", () => ({
  useTimeOffPolicyChangeImpact: () => ({
    data: { completed: [], people: 3, peopleOnPolicy: 0, shortPeriods: 0, notShown: 0, nowShort: {} }, isLoading: false, error: null, refetch: jest.fn(),
  }),
}));

const open = (props: Partial<ComponentProps<typeof PolicyWizardModal>> = {}) => {
  const onSave = jest.fn().mockResolvedValue(undefined);
  const onCancel = jest.fn();
  render(
    <PolicyWizardModal
      mode="edit"
      initialValues={values}
      policyId="p1"
      editedRequest={(edited) => ({ policy: buildUpdatePolicyRequest(edited) })}
      onSaveAction={onSave}
      onCancelAction={onCancel}
      {...props}
    />,
  );
  return { onSave, onCancel };
};
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const fill = () => fireEvent.change(screen.getByRole("textbox", { name: /how many/i }), { target: { value: "20" } });
const rename = (name: string) => fireEvent.change(screen.getByLabelText("Name"), { target: { value: name } });

describe("PolicyWizardModal — a refusal", () => {
  it("goes back to the name when the name is what was refused", async () => {
    const message = "A policy with this name already exists.";
    open({
      startStep: "requests",
      onSaveAction: jest.fn().mockRejectedValue(
        new ActionError({ code: "TOP00004", errorMessage: message, fieldErrors: { name: message } }),
      ),
    });
    press("Save");
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
  });

  it("keeps any other refusal on the step it was saved from", async () => {
    const message = "Somebody saved this policy since you opened it.";
    open({ startStep: "changes", onSaveAction: jest.fn().mockRejectedValue(new Error(message)) });
    press("Save");
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.queryByLabelText("Name")).toBeNull();
  });
});

describe("PolicyWizardModal — the colour", () => {
  it("opens a new policy on the first colour nobody uses", () => {
    open({ mode: "create", initialValues: undefined, policyId: undefined });
    const picked = screen.getAllByRole("radio").filter((one) => one.getAttribute("aria-checked") === "true");
    expect(picked.map((one) => one.getAttribute("aria-label") ?? one.textContent)).toEqual(expect.arrayContaining([expect.stringMatching(/Lilac/)]));
  });
});

describe("PolicyWizardModal — how people get their days", () => {
  it("only says it once people have the policy", () => {
    open({ startStep: "days", initialValues: { ...values, grantingModeLocked: true } });
    expect(screen.getByText("All at once")).toBeInTheDocument();
    expect(screen.queryByRole("radio", { name: "All at once" })).toBeNull();
    expect(screen.getByText("Can’t be changed once people have the policy")).toBeInTheDocument();
  });

  it("asks while nobody has it", () => {
    open({ startStep: "days" });
    expect(screen.getByRole("radio", { name: "All at once" })).toBeEnabled();
  });
});

describe("PolicyWizardModal — a new policy", () => {
  it("does not go past a step that is not ready, and says why", () => {
    open({ mode: "create", initialValues: undefined, policyId: undefined });
    press("Next");
    expect(screen.getByText("Please enter a policy name (at least 2 characters).")).toBeInTheDocument();
    rename("Study leave");
    press("Next");
    expect(screen.getByRole("heading", { name: "How do people get their days?" })).toBeInTheDocument();
  });

  it("pays only for the first days, and wants their number", async () => {
    const { onSave } = open({ mode: "create", initialValues: undefined, policyId: undefined });
    rename("Sick leave");
    press("Next");
    fill();
    fireEvent.click(screen.getByRole("radio", { name: "Only the first days" }));
    const first = screen.getByRole("textbox", { name: "Only the first days" });
    expect(first).toHaveValue("14");
    fireEvent.change(first, { target: { value: "2.5" } });
    press("Next");
    expect(screen.getByText("Say how many first days are paid, in whole days.")).toBeInTheDocument();
    fireEvent.change(first, { target: { value: "3" } });
    press("Save as draft");
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ paid: true, paidFirstDays: "3" }), expect.anything()));
  });

  it("forgets the number once the time off is simply paid or unpaid", async () => {
    const { onSave } = open({ mode: "create", initialValues: undefined, policyId: undefined });
    rename("Sick leave");
    press("Next");
    fill();
    fireEvent.click(screen.getByRole("radio", { name: "Only the first days" }));
    fireEvent.click(screen.getByRole("radio", { name: "Unpaid" }));
    expect(screen.queryByRole("textbox", { name: "Only the first days" })).not.toBeInTheDocument();
    press("Save as draft");
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ paid: false, paidFirstDays: "" }), expect.anything()));
  });

  it("keeps a draft with the steps gone through", async () => {
    const { onSave } = open({ mode: "create", initialValues: undefined, policyId: undefined });
    rename("Study leave");
    press("Next");
    fill();
    press("Save as draft");
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Study leave" }),
      expect.objectContaining({ activate: false, done: ["name", "days"] }),
    ));
  });

  it("turns it on from Check, the usual settings taken for the rest", async () => {
    const { onSave } = open({ mode: "create", initialValues: undefined, policyId: undefined });
    rename("Study leave");
    press("Next");
    fill();
    press("Use usual settings for the rest");
    press("Turn on");
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ activate: true })));
  });
});

describe("PolicyWizardModal — a broken rule", () => {
  it("asks what happens even with no rules, asking anyway the usual answer, and saves the other one", async () => {
    const { onSave } = open({ startStep: "requests" });
    expect(screen.getByRole("radio", { name: "They can still ask" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "Stop the request" }));
    press("Save");
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ reqRuleBreaks: "STOP" }), expect.anything()));
  });
});

describe("PolicyWizardModal — the days for holidays", () => {
  const lieu = {
    ...values, name: "Days in lieu", forHolidays: true, takeLaterTerm: "LAW" as const, takeLaterLaw: { countryCode: "LU", months: 3, others: false },
  };

  it("asks only what can be set, and takes no less than the law gives", async () => {
    const { onSave } = open({ startStep: "balance", initialValues: lieu });
    expect(screen.getAllByRole("listitem").map((one) => one.textContent)).toEqual(["Name", "Balance", "Requests", "Changes"]);
    expect(screen.getByRole("dialog", { name: "How long can people use each day?" })).toHaveTextContent("Luxembourg: 3 months");

    fireEvent.click(screen.getByRole("radio", { name: "Your own time" }));
    const months = screen.getByRole("textbox", { name: "Use each day within" });
    expect(months).toHaveValue("6");
    expect(screen.getByText("Luxembourg’s law asks for at least 3 months. A day not used in time is gone.")).toBeInTheDocument();
    fireEvent.change(months, { target: { value: "2" } });
    press("Save");
    expect(await screen.findByText("Enter how many months people have, from 3 to 60.")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();

    fireEvent.change(months, { target: { value: "9" } });
    press("Save");
    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(buildUpdatePolicyRequest(onSave.mock.calls[0][0])).toMatchObject({ takeLaterTerm: "OWN", takeLaterMonths: 9 });
  });

  it("does not offer the law where it names no time", () => {
    open({ startStep: "balance", initialValues: { ...lieu, takeLaterTerm: "NO_LIMIT", takeLaterLaw: null } });
    expect(screen.queryByRole("radio", { name: "As the law says" })).toBeNull();
    expect(screen.getByRole("radio", { name: "No limit" })).toBeChecked();
  });

  it("sends no such time for any other policy", () => {
    expect(buildUpdatePolicyRequest(values)).not.toHaveProperty("takeLaterTerm");
  });
});

describe("PolicyWizardModal — closing", () => {
  it("asks before it drops what was changed, and goes at once when nothing was", () => {
    const first = open();
    press("Cancel");
    expect(first.onCancel).toHaveBeenCalled();
  });

  it("counts the changed steps", () => {
    const { onCancel } = open();
    rename("Yearly leave");
    press("Cancel");
    const question = screen.getByRole("alertdialog");
    expect(question).toHaveTextContent("You have 1 unsaved change");
    expect(onCancel).not.toHaveBeenCalled();
    fireEvent.click(within(question).getByRole("button", { name: "Don’t save" }));
    expect(onCancel).toHaveBeenCalled();
  });
});

describe("PolicyWizardModal — a policy in use", () => {
  it("saves at once where nobody has it", async () => {
    const { onSave } = open();
    press("Save");
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ startsOn: null })));
  });

  it("asks first, takes a later day, and wants the date once it is chosen", async () => {
    const { onSave } = open({ inUse: true });
    press("Save");
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: /^Save changes to Annual Leave\?$/ })).toHaveTextContent("3 people have this policy. Time off already booked stays as it is.");
    fireEvent.click(screen.getByRole("radio", { name: "On a date" }));
    press("Save changes");
    expect(await screen.findByText("Pick the date the new rules start.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Today" }));
    press("Save changes");
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ startsOn: null })));
  });

  it("opens a planned change on its day and its choices", async () => {
    const choices = { quotaChange: "PRORATED" as const, renewalChange: "PRORATED" as const, approveRequestIds: ["r1"] };
    const { onSave } = open({ inUse: true, planned: { startsOn: "2099-01-01", choices } });
    press("Save");
    press("Save changes");
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ choices, startsOn: "2099-01-01" })));
  });
});
