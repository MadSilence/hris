import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto";
import type { TimeOffAssignmentFirstPeriodDTO, TimeOffAssignmentSameTypeDTO } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto";
import { AssignGrantField } from "./AssignGrantField";

let mockFirst: TimeOffAssignmentFirstPeriodDTO | null = null;
let mockSame: TimeOffAssignmentSameTypeDTO | null = null;
let mockSelected = 1;
const same: TimeOffAssignmentSameTypeDTO = { people: 1, person: null, policies: ["Annual leave"], left: 3, unit: TimeOffPolicyUnit.Days };
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffAssignmentImpact", () => ({
  useTimeOffAssignmentImpact: () => ({ data: { selected: mockSelected, withoutApprover: [], withoutHireDate: [], firstPeriod: mockFirst, sameType: mockSame } }),
}));

const first: TimeOffAssignmentFirstPeriodDTO = {
  people: 1,
  nextPeriod: "2027-01-01",
  unit: TimeOffPolicyUnit.Days,
  policyChoice: "PRORATED",
  grants: [
    { choice: "WHOLE_PERIOD", least: 25, most: 25 },
    { choice: "PRORATED", least: 12.5, most: 12.5 },
    { choice: "NEXT_PERIOD", least: 0, most: 0 },
  ],
};
const field = (props: Partial<React.ComponentProps<typeof AssignGrantField>> = {}) =>
  render(<AssignGrantField policyId="p" userIds={["u"]} effectiveFrom="2026-07-02" value={null} onChange={jest.fn()} {...props} />);

describe("AssignGrantField", () => {
  it("says what each choice comes to, starting from the policy's own setting", () => {
    mockFirst = first;
    const onChange = jest.fn();
    field({ onChange });
    expect(screen.getByRole("radio", { name: /The share/ })).toBeChecked();
    expect(screen.getByRole("radio", { name: /The share/ })).toHaveAccessibleDescription("12.5 days");
    expect(screen.getByRole("radio", { name: /The whole amount/ })).toHaveAccessibleDescription("25 days");
    expect(screen.getByRole("radio", { name: /Nothing/ })).toHaveAccessibleDescription(/^0 now, the whole amount on .*2027/);
    fireEvent.click(screen.getByRole("radio", { name: /The whole amount/ }));
    expect(onChange).toHaveBeenCalledWith("WHOLE_PERIOD");
  });

  it("starts from the share where somebody already has a policy of the type", () => {
    mockFirst = { ...first, policyChoice: "WHOLE_PERIOD" };
    field();
    expect(screen.getByRole("radio", { name: /The whole amount/ })).toBeChecked();
    cleanup();
    mockSame = same;
    field();
    expect(screen.getByRole("radio", { name: /The share/ })).toBeChecked();
    mockSame = null;
  });

  it("marks nothing where only some of them have one: each gets their own", () => {
    mockFirst = { ...first, people: 3, policyChoice: "WHOLE_PERIOD" };
    mockSame = same;
    mockSelected = 3;
    field();
    for (const choice of screen.getAllByRole("radio")) expect(choice).not.toBeChecked();
    mockSame = null;
    mockSelected = 1;
  });

  it("gives a range when people would get different amounts", () => {
    mockFirst = { ...first, people: 3, nextPeriod: null, grants: [{ choice: "PRORATED", least: 1, most: 20 }] };
    field();
    expect(screen.getByRole("radio", { name: /The share/ })).toHaveAccessibleDescription("1 day to 20 days, by person");
    expect(screen.getByRole("radio", { name: /Nothing/ })).toHaveAccessibleDescription(/when their next period starts/);
  });

  it("asks nothing when every choice gives the same", () => {
    mockFirst = null;
    const { container } = field();
    expect(container).toBeEmptyDOMElement();
  });
});
