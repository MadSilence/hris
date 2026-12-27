import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import type { TimeOffPolicyChangeImpactDTO, UpdateTimeOffPolicyRequest } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffPolicyPeriod } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyUnit";
import { partialMock } from "@/test/types";
import { NO_CHOICES, PolicyChangeList, type PolicyChangeChoices, type YearlyDays } from "./PolicyChangeList";

type Item = TimeOffPolicyChangeImpactDTO["completed"][number];
const item = (id: string, over: Partial<Item> = {}): Item => ({
  requestId: id, userId: `u-${id}`, personName: `Person ${id}`, startDate: "2027-03-01", endDate: "2027-03-07",
  amount: 5, unit: TimeOffPolicyUnit.Days, ...over,
});

const onChange = jest.fn();
const Host = ({ impact, was, edited }: {
  impact: Partial<TimeOffPolicyChangeImpactDTO>; was: YearlyDays; edited: Partial<UpdateTimeOffPolicyRequest>;
}) => {
  const [choices, setChoices] = useState(NO_CHOICES);
  return (
    <PolicyChangeList
      impact={{ completed: [], people: 3, peopleOnPolicy: 0, shortPeriods: 0, notShown: 0, nowShort: {}, ...impact }}
      edited={partialMock<UpdateTimeOffPolicyRequest>({ unit: TimeOffPolicyUnit.Days, period: TimeOffPolicyPeriod.Year, yearlyQuota: 25, ...edited })}
      was={was}
      choices={choices}
      onChange={(next) => {
        onChange(next);
        setChoices(next);
      }}
    />
  );
};
const show = (impact: Partial<TimeOffPolicyChangeImpactDTO>, was: YearlyDays = 20, edited: Partial<UpdateTimeOffPolicyRequest> = {}) =>
  render(<Host impact={impact} was={was} edited={edited} />);
const last = (): PolicyChangeChoices => onChange.mock.calls.at(-1)?.[0] ?? NO_CHOICES;

describe("PolicyChangeList", () => {
  beforeEach(() => onChange.mockClear());

  it("asks nothing when nothing is left open", () => {
    const { container } = show({});
    expect(container).toBeEmptyDOMElement();
  });

  it("asks when people get the days added, at the next renewal unless told otherwise", () => {
    show({ peopleOnPolicy: 3 });
    expect(screen.getByRole("radiogroup", { name: "Days go from 20 to 25 a year. When do people get the 5 more?" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "When their year renews" })).toBeChecked();
    expect(screen.getByText("Everyone gets 25 at the start of their next year")).toBeInTheDocument();
    expect(screen.getByText("They get part of the 5 days for the months left this year")).toBeInTheDocument();
    expect(screen.getByText("Everyone gets 5 more days today")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Now, their share" }));
    expect(last().quotaChange).toBe("PRORATED");
  });

  it("asks the same of fewer days, in what they lose", () => {
    show({ peopleOnPolicy: 3 }, 26);
    expect(screen.getByRole("radiogroup", { name: "Days go from 26 to 25 a year. When does it start for people?" })).toBeInTheDocument();
    expect(screen.getByText("Everyone has 1 fewer day from today")).toBeInTheDocument();
  });

  it("speaks of hours, of the policy's own period, and of a limit where there was none", () => {
    const { unmount } = show({ peopleOnPolicy: 1 }, 80, { unit: TimeOffPolicyUnit.Hours, period: TimeOffPolicyPeriod.Quarter, yearlyQuota: 90 });
    expect(screen.getByRole("radiogroup", { name: "Hours go from 80 to 90 a quarter. When do people get the 10 more?" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "When their quarter renews" })).toBeInTheDocument();
    unmount();
    show({ peopleOnPolicy: 1 }, null);
    expect(screen.getByRole("radiogroup", { name: "People now get 25 a year. When does it start for them?" })).toBeInTheDocument();
    expect(screen.getByText("Everyone gets 25 days today")).toBeInTheDocument();
  });

  it("says how many waiting requests ask for more than the edited limit, by when the new number starts", () => {
    show({ peopleOnPolicy: 3, nowShort: { NEXT_PERIOD: 0, PRORATED: 1, WHOLE_PERIOD: 2 } }, 26);
    expect(screen.queryByText(/waiting for approval/)).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "Now, their share" }));
    expect(screen.getByText("1 request waiting for approval goes below 0 days")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Now, all of them" }));
    expect(screen.getByText("2 requests waiting for approval go below 0 days")).toBeInTheDocument();
  });

  it("says it when only how far below zero a balance goes was changed", () => {
    show({ nowShort: { NEXT_PERIOD: 1, PRORATED: 1, WHOLE_PERIOD: 1 } }, 25, { allowNegativeBalance: true, maxNegativeBalance: 5 });
    expect(screen.getByText("1 request waiting for approval goes below −5 days")).toBeInTheDocument();
  });

  it("says what a change of unit turns over", () => {
    show({ conversion: { people: 1, requests: 1 } });
    expect(screen.getByText(/Saving turns this policy into days/)).toBeInTheDocument();
  });

  it("asks what a short period before the new renewal date gives, its share unless told otherwise", () => {
    show({ shortPeriods: 2 });
    expect(screen.getByRole("radiogroup", { name: /leaves a shorter period before it for 2 people/ })).toBeInTheDocument();
    expect(last().renewalChange).toBe("PRORATED");
    fireEvent.click(screen.getByRole("radio", { name: "The whole amount" }));
    expect(last().renewalChange).toBe("WHOLE_PERIOD");
  });

  it("approves a finished request only when it is ticked", () => {
    show({ completed: [item("a"), item("b")], notShown: 2 });
    expect(screen.getByText(/2 more requests belong to people you cannot see/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: /Person a/ }));
    expect(last().approveRequestIds).toEqual(["a"]);
    fireEvent.click(screen.getByRole("checkbox", { name: "Approve all of them" }));
    expect(last().approveRequestIds).toEqual(["a", "b"]);
  });
});
