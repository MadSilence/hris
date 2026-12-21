import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import type { SaveTimeOffPolicyRequest, TimeOffPolicyChangeImpactDTO } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyUnit";
import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffRequestStatus";
import { partialMock } from "@/test/types";
import { NO_CHOICES, PolicyChangeList, type PolicyChangeChoices } from "./PolicyChangeList";

let mockAnswer: { data?: TimeOffPolicyChangeImpactDTO; isLoading: boolean; error: unknown; refetch: () => void };
jest.mock(
  "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicyChangeImpact",
  () => ({ useTimeOffPolicyChangeImpact: () => mockAnswer }),
);

type Item = TimeOffPolicyChangeImpactDTO["requests"][number];
const item = (id: string, over: Partial<Item>): Item => ({
  requestId: id,
  userId: `u-${id}`,
  personName: `Person ${id}`,
  startDate: "2027-03-01",
  endDate: "2027-03-07",
  status: TimeOffRequestStatus.Pending,
  underWay: false,
  amountNow: 5,
  amountThen: null,
  wouldFinish: false,
  blockedDays: [],
  ...over,
});

const answer = (over: Partial<TimeOffPolicyChangeImpactDTO>) => {
  mockAnswer = { data: { requests: [], peopleOnPolicy: 0, shortPeriods: 0, notShown: 0, ...over }, isLoading: false, error: null, refetch: jest.fn() };
};

const onChange = jest.fn();
const Host = () => {
  const [choices, setChoices] = useState(NO_CHOICES);
  return (
    <PolicyChangeList
      policyId="p1"
      edited={partialMock<SaveTimeOffPolicyRequest>({ policy: partialMock<SaveTimeOffPolicyRequest["policy"]>({ unit: TimeOffPolicyUnit.Days }) })}
      choices={choices}
      onChange={(next) => {
        onChange(next);
        setChoices(next);
      }}
    />
  );
};
const last = (): PolicyChangeChoices => onChange.mock.calls.at(-1)?.[0] ?? NO_CHOICES;

describe("PolicyChangeList", () => {
  beforeEach(() => onChange.mockClear());

  it("leaves every request as it is until one is ticked, or all of them", () => {
    answer({ requests: [item("a", { amountThen: 7 }), item("b", { amountThen: 7, underWay: true })] });
    render(<Host />);
    expect(screen.getByText("2 requests count differently under the new settings")).toBeInTheDocument();
    expect(screen.getByText(/under way/)).toBeInTheDocument();
    expect(last().recountRequestIds).toEqual([]);

    fireEvent.click(screen.getByRole("checkbox", { name: /Person a/ }));
    expect(last().recountRequestIds).toEqual(["a"]);
    fireEvent.click(screen.getByRole("checkbox", { name: "Count all of them again" }));
    expect(last().recountRequestIds).toEqual(["a", "b"]);
    expect(last().approveRequestIds).toEqual([]);
  });

  it("offers the recount beside a change of unit, in the new unit", () => {
    answer({ requests: [item("a", { amountNow: 2, amountThen: 4 })], conversion: { people: 1, requests: 1 } });
    render(<Host />);
    expect(screen.getByText(/Saving turns this policy into days/)).toBeInTheDocument();
    expect(screen.getByText("2 → 4 days")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: /Person a/ }));
    expect(last().recountRequestIds).toEqual(["a"]);
  });

  it("approves a finished request only when it is ticked, and names the ones a blackout refuses", () => {
    answer({ requests: [item("a", { wouldFinish: true }), item("b", { blockedDays: ["2027-03-02"] })], notShown: 2 });
    render(<Host />);
    expect(screen.getByText("1 waiting request falls on days you are restricting")).toBeInTheDocument();
    expect(screen.getByText(/2 more requests belong to people you cannot see/)).toBeInTheDocument();
    expect(screen.queryByRole("checkbox", { name: /Person b/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: /Person a/ }));
    expect(last().approveRequestIds).toEqual(["a"]);
  });

  it("gives nothing for the running period on a new quota unless the administrator says so", () => {
    answer({ peopleOnPolicy: 3 });
    render(<Host />);
    expect(last().quotaChange).toBe("NEXT_PERIOD");
    fireEvent.click(screen.getByRole("radio", { name: "The share for the days still ahead" }));
    expect(last().quotaChange).toBe("PRORATED");
  });

  it("asks what a short period before the new renewal date gives, its share unless told otherwise", () => {
    answer({ shortPeriods: 2 });
    render(<Host />);
    expect(screen.getByText(/leaves a shorter period before it for 2 people/)).toBeInTheDocument();
    expect(last().renewalChange).toBe("PRORATED");
    fireEvent.click(screen.getByRole("radio", { name: "The whole amount" }));
    expect(last().renewalChange).toBe("WHOLE_PERIOD");
  });

  it("says so when nothing is touched, and when it could not be checked", () => {
    answer({});
    const { unmount } = render(<Host />);
    expect(screen.getByText("No filed request is affected by these changes.")).toBeInTheDocument();
    unmount();
    mockAnswer = { data: undefined, isLoading: false, error: new Error("x"), refetch: jest.fn() };
    render(<Host />);
    expect(screen.getByText("We couldn’t check what this change touches")).toBeInTheDocument();
  });
});
