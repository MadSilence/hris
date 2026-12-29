import { fireEvent, render, screen, within } from "@testing-library/react";
import type { PolicyDraft } from "@/api/modules/operations/propose/draftPolicy";
import type { LawComparison } from "@/api/modules/operations/propose/policyLaw";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto";
import { takePolicyDraft } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/policyDraftHandoff";
import { PolicyDraftCard } from "./PolicyDraftCard";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const policy: PolicyDraft = {
  name: "Annual leave", description: null, category: LeaveTypeCategory.Vacation, days: 15, per: "YEAR", counting: "WORKING_DAYS", given: "AT_ONCE",
  fromStartDate: false, yearStart: null, carryOver: { days: 5, months: 3 }, waitMonths: null, noticeDays: null, noteFromDay: null, paid: true,
  paidFirstDays: null, belowZeroDays: null,
};
const show = (law: LawComparison[]) => {
  const onChange = jest.fn();
  render(<PolicyDraftCard block={{ kind: "policyDraft", id: "b", state: "draft", draft: { policy, categoryId: "vac", law } }} onChange={onChange} />);
  return onChange;
};

describe("PolicyDraftCard", () => {
  it("says the draft in words, and that nothing was compared when there is no law", () => {
    show([]);
    expect(screen.getByText("15 working days a year")).toBeInTheDocument();
    expect(screen.getByText("Up to 5 days move to the next period, for 3 months")).toBeInTheDocument();
    expect(screen.getByText("These numbers weren’t compared with the law.")).toBeInTheDocument();
  });

  it("shows each difference from the law, marking what gives less", () => {
    show([{
      countryCode: "DE",
      policy: { name: "Annual leave", line: "20 working days a year" },
      differences: [
        { yours: { what: "days", days: 15, per: "YEAR", counting: "WORKING_DAYS" }, law: { what: "days", days: 20, per: "YEAR", counting: "WORKING_DAYS" }, below: true },
        { yours: { what: "wait", months: 0 }, law: { what: "wait", months: 6 }, below: false },
      ],
    }]);
    const section = within(screen.getByRole("region", { name: "Compared with the law of Germany" }));
    const [days, wait] = section.getAllByRole("listitem");
    expect(days).toHaveTextContent("DaysLess than the lawDraft: 15 working days a yearLaw: 20 working days a year");
    expect(wait).toHaveTextContent("Can be usedDraft: From the first day of workLaw: After 6 months of work");
    expect(screen.queryByText(/weren’t compared/)).not.toBeInTheDocument();
  });

  it("opens the policy window on the draft, and is dismissed in the chat", () => {
    const onChange = show([]);
    fireEvent.click(screen.getByRole("button", { name: "Open in editor" }));
    const params = new URLSearchParams((push.mock.calls[0][0] as string).split("?")[1]);
    expect(takePolicyDraft(params.get("draft")!)).toEqual({ categoryId: "vac", policy });
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ state: "dismissed" }));
  });
});
