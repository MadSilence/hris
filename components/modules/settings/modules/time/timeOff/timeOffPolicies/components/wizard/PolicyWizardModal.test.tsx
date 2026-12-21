import type { ComponentProps } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { PolicyActionError } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/policyActionError";
import {
  defaultPolicyWizardValues,
  PolicyWizardModal,
} from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/wizard";

const values = { ...defaultPolicyWizardValues, name: "Annual Leave" };

// The other policies' colours: what the picker marks "In use" and what a new policy skips.
jest.mock("@/components/modules/settings/modules/general/companyProfile/hooks/useCompanySettings", () => ({
  useCompanySettings: () => ({ data: { dailyNormMinutes: 480 } }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies", () => ({
  useTimeOffPolicies: () => ({
    data: [
      { id: "p1", name: "Annual Leave", color: "berry" },
      { id: "p2", name: "Sick Leave", color: "plum" },
    ],
  }),
}))

/** A save refused for its name (TOP00004) is shown under Name, with the wizard back on that step. */
describe("PolicyWizardModal — a refused name", () => {
  it("goes back to Basics and says it under Name", async () => {
    const onSubmit = jest.fn().mockRejectedValue(
      new PolicyActionError(
        {
          status: ActionStatus.ERROR,
          code: "TOP00004",
          errorMessage: "A policy with this name already exists.",
          fieldErrors: { name: "A policy with this name already exists." },
        },
        "fallback",
      ),
    );
    render(
      <PolicyWizardModal isOpen mode="edit" initialValues={values} onSubmitAction={onSubmit} onCancelAction={jest.fn()} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Review/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(screen.getByText("A policy with this name already exists.")).toBeInTheDocument());
    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText(/Step 1 of/)).toBeInTheDocument();
  });

  it("keeps any other refusal in the form's footer", async () => {
    const onSubmit = jest.fn().mockRejectedValue(new Error("Somebody saved this policy since you opened it."));
    render(
      <PolicyWizardModal isOpen mode="edit" initialValues={values} onSubmitAction={onSubmit} onCancelAction={jest.fn()} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Review/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() =>
      expect(screen.getByText("Somebody saved this policy since you opened it.")).toBeInTheDocument(),
    );
    expect(screen.getByText(/Step 12 of/)).toBeInTheDocument();
  });
});

describe("PolicyWizardModal — the colour", () => {
  it("opens a new policy on the first colour nobody uses, and marks the used ones", () => {
    render(<PolicyWizardModal isOpen mode="create" onSubmitAction={jest.fn()} onCancelAction={jest.fn()} />);
    const picked = screen.getAllByRole("radio").find((r) => r.getAttribute("aria-checked") === "true");
    expect(picked).toHaveAccessibleName("Lilac"); // Berry and Plum are taken
    expect(screen.getByRole("radio", { name: /^Berry, Used by Annual Leave/ })).toBeInTheDocument();
  });

  it("moves the choice with the arrow keys", () => {
    render(<PolicyWizardModal isOpen mode="edit" initialValues={{ ...values, color: "lilac" }} onSubmitAction={jest.fn()} onCancelAction={jest.fn()} />);
    fireEvent.keyDown(screen.getByRole("radio", { name: "Lilac" }), { key: "ArrowRight" });
    expect(screen.getByRole("radio", { name: "Indigo" })).toHaveAttribute("aria-checked", "true");
    fireEvent.keyDown(screen.getByRole("radio", { name: "Indigo" }), { key: "ArrowDown" });
    expect(screen.getByRole("radio", { name: "Orange" })).toHaveAttribute("aria-checked", "true");
  });
});

describe("PolicyWizardModal — when the change takes effect", () => {
  const open = (props: Partial<ComponentProps<typeof PolicyWizardModal>> = {}) => {
    const onSubmit = jest.fn();
    render(
      <PolicyWizardModal isOpen mode="edit" canPlan initialValues={values} onSubmitAction={onSubmit} onCancelAction={jest.fn()} {...props} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Review/ }));
    return onSubmit;
  };
  const save = () => fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

  it("takes effect on saving unless a later date is chosen, and asks for that date", async () => {
    const onSubmit = open();
    fireEvent.click(screen.getByRole("radio", { name: "On a later date" }));
    save();
    expect(await screen.findByText("Pick the date the change takes effect.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("radio", { name: "When I save it" }));
    save();
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.anything(), false, expect.anything(), null));
  });

  it("opens a planned change on its day and its choices", async () => {
    const choices = { quotaChange: "PRORATED" as const, renewalChange: "PRORATED" as const, recountRequestIds: ["r1"], approveRequestIds: [] };
    const planned = { startsOn: "2099-01-01", choices };
    const onSubmit = open({ planned });
    save();
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.anything(), false, choices, "2099-01-01"));
  });

  it("offers no date where the policy is not in use", () => {
    open({ canPlan: false });
    expect(screen.queryByRole("radio", { name: "On a later date" })).toBeNull();
  });
});
