import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { defaultPolicyWizardValues } from "./policyWizardTypes";
import { EntitlementStep } from "./PolicyWizardSteps";

jest.mock("@/components/desact/select", () => jest.requireActual("@/test/selectMock"));
jest.mock("@/components/hooks/useUser/useUser", () => ({ useUser: () => ({ data: undefined }) }));
jest.mock("@/components/modules/settings/modules/roles/hooks/useRoles", () => ({ useRoles: () => ({ data: [] }) }));

const Step = () => {
  const [values, setValues] = useState(defaultPolicyWizardValues);
  return <EntitlementStep values={values} set={(key, value) => setValues((v) => ({ ...v, [key]: value }))} />;
};

describe("EntitlementStep — renewal", () => {
  it("opens the day and month for a custom date and keeps them while 1 / 1 is in the fields", () => {
    render(<Step />);
    const renewal = document.querySelector<HTMLSelectElement>("#wiz-renewal")!;
    fireEvent.change(renewal, { target: { value: "FIXED_DATE" } });
    expect(renewal).toHaveValue("FIXED_DATE");

    const month = screen.getByLabelText(/month/i);
    fireEvent.change(month, { target: { value: "1" } });
    fireEvent.change(month, { target: { value: "12" } });
    expect(screen.getByLabelText(/month/i)).toHaveValue(12);

    fireEvent.change(renewal, { target: { value: "YEAR_START" } });
    expect(screen.queryByLabelText(/month/i)).toBeNull();
  });
});
