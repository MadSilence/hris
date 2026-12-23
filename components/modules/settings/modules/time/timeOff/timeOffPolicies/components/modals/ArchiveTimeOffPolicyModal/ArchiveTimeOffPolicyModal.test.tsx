import { fireEvent, render, screen } from "@testing-library/react";
import { TimeOffPolicyUnit, type TimeOffPolicyArchiveImpactDTO } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { ArchiveTimeOffPolicyModal } from "./ArchiveTimeOffPolicyModal";

let mockData: TimeOffPolicyArchiveImpactDTO;
jest.mock(
  "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicyArchiveImpact",
  () => ({ useTimeOffPolicyArchiveImpact: () => ({ data: mockData, isLoading: false, error: null, refetch: jest.fn() }) }),
);

const open = () =>
  render(
    <ArchiveTimeOffPolicyModal
      policy={{ id: "p1", name: "Annual leave", color: "berry" }}
      isLoading={false}
      onConfirmAction={jest.fn()}
      onCancelAction={jest.fn()}
    />,
  );

describe("ArchiveTimeOffPolicyModal", () => {
  it("says how many lose it and what stays, then names each person and counts the ones the reader may not see", () => {
    mockData = {
      unit: TimeOffPolicyUnit.Days,
      people: [
        { userId: "a", personName: "Anna Berg", left: 7.5, waiting: 1, kept: 2 },
        { userId: "b", personName: "Bob Lind", left: 0, waiting: 0, kept: 0 },
      ],
      notShown: 1,
      waiting: 2,
      automations: [],
      plannedChangeOn: null,
    };
    open();
    const lines = screen.getAllByRole("listitem").map((line) => line.textContent);
    expect(lines).toEqual([
      "3 people lose it from today See who",
      "2 requests waiting for approval are canceled",
      "Time off approved for later stays as it is",
      "Time off they already took stays in their history",
    ]);
    fireEvent.click(screen.getByRole("button", { name: "See who" }));
    expect(
      screen.getByText("1 waiting request canceled · 2 approved time offs stay · 7.5 days left unused"),
    ).toBeInTheDocument();
    expect(screen.getByText("Nothing to lose")).toBeInTheDocument();
    expect(screen.getByText("1 more person you cannot see is touched too.")).toBeInTheDocument();
  });

  it("says so when nobody is on it", () => {
    mockData = { unit: TimeOffPolicyUnit.Days, people: [], notShown: 0, waiting: 0, automations: [], plannedChangeOn: null };
    open();
    expect(screen.getByText("Nobody is on this policy.")).toBeInTheDocument();
  });

  it("names the flows it pauses and the waiting change it cancels", () => {
    mockData = {
      unit: TimeOffPolicyUnit.Days, people: [], notShown: 0, waiting: 0,
      automations: ["Extra days at five years"], plannedChangeOn: "2027-02-01",
    };
    open();
    expect(screen.getByText(/Extra days at five years/)).toBeInTheDocument();
    expect(screen.getByText(/^The change of this policy planned for .*2027/)).toBeInTheDocument();
  });
});
