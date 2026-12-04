import { fireEvent, render, screen } from "@testing-library/react";
import { TimeOffRequestUnit } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";
import { defaultPolicyWizardValues } from "./policyWizardTypes";
import { RequestsStep } from "./PolicyWizardSteps";

jest.mock("@/components/hooks/useUser/useUser", () => ({ useUser: () => ({ data: undefined }) }));
jest.mock("@/components/modules/settings/modules/roles/hooks/useRoles", () => ({ useRoles: () => ({ data: [] }) }));

/** The policy switch on the request-rules step (TIME_OFF.md § "Half days" 6). */
describe("RequestsStep — Allow half days", () => {
  const halfDaysSwitch = () => {
    const label = screen.getByText("Allow half days");
    const row = label.parentElement as HTMLElement;
    return row.querySelector("[role=switch]") as HTMLElement;
  };

  it("is off for a new policy (H6)", () => {
    render(<RequestsStep values={defaultPolicyWizardValues} set={jest.fn()} />);
    expect(halfDaysSwitch()).toHaveAttribute("aria-checked", "false");
  });

  it("is on for a policy saved as half days, and for one saved as hours (H4)", () => {
    const { unmount } = render(
      <RequestsStep values={{ ...defaultPolicyWizardValues, reqMinRequestUnit: TimeOffRequestUnit.HalfDay }} set={jest.fn()} />,
    );
    expect(halfDaysSwitch()).toHaveAttribute("aria-checked", "true");
    unmount();
    render(<RequestsStep values={{ ...defaultPolicyWizardValues, reqMinRequestUnit: TimeOffRequestUnit.Hours }} set={jest.fn()} />);
    expect(halfDaysSwitch()).toHaveAttribute("aria-checked", "true");
  });

  it("writes HALF_DAY when turned on and FULL_DAY when turned off", () => {
    const set = jest.fn();
    const { unmount } = render(<RequestsStep values={defaultPolicyWizardValues} set={set} />);
    fireEvent.click(halfDaysSwitch());
    expect(set).toHaveBeenCalledWith("reqMinRequestUnit", TimeOffRequestUnit.HalfDay);
    unmount();

    render(<RequestsStep values={{ ...defaultPolicyWizardValues, reqMinRequestUnit: TimeOffRequestUnit.Hours }} set={set} />);
    fireEvent.click(halfDaysSwitch());
    expect(set).toHaveBeenLastCalledWith("reqMinRequestUnit", TimeOffRequestUnit.FullDay);
  });
});
