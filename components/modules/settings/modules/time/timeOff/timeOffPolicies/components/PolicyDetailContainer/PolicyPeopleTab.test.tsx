import { useEffect } from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffPolicyAssignmentStatus } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto/TimeOffPolicyAssignmentStatus";
import type { TimeOffPolicy, TimeOffPolicyAssignment } from "@/models/timeOff";
import { partialMock } from "@/test/types";
import type { AssignPeopleModalProps } from "@/components/audience/assignment/AssignPeopleModal";
import { PolicyPeopleTab } from "./PolicyPeopleTab";

let mockPeople: TimeOffPolicyAssignment[] = [];
let mockRights: string[] = [];
const mockMounts = { count: 0 };
const mockEnd = jest.fn();
const mockAsk = jest.fn();
const mockAdd = jest.fn();
const mockTaken = jest.fn();
const mockAdjust = jest.fn();

jest.mock("@/components/auth/useAccess", () => ({
  useCanAccess: (resource: string, action: string) => mockRights.includes(`${resource} ${action}`),
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));
jest.mock(
  "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffPolicyAssignments",
  () => ({ useTimeOffPolicyAssignments: () => ({ data: mockPeople, isLoading: false, error: null }) }),
);
jest.mock(
  "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useEndTimeOffPolicyAssignment",
  () => ({ useEndTimeOffPolicyAssignment: () => ({ mutateAsync: mockEnd }) }),
);
jest.mock(
  "@/components/modules/timeOff/balances/hooks/useAdjustPolicyBalances",
  () => ({ useAdjustPolicyBalances: () => ({ mutateAsync: mockAdjust, isPending: false }) }),
);
jest.mock("@/components/modules/settings/shared/UserChip/UserChip", () => ({
  __esModule: true,
  default: ({ name }: { name: string }) => <span>{name}</span>,
}));
jest.mock("@/components/audience/assignment/history/AssignmentHistory", () => ({
  AssignmentHistoryList: () => null,
  HistoryToggle: () => null,
}));
jest.mock("../GrantChoiceField", () => ({ AssignGrantField: () => null, grantToSend: () => null }));
jest.mock(
  "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffAssignmentImpact",
  () => ({ useAskTimeOffAssignmentImpact: () => mockAsk }),
);
jest.mock("./PolicyAssignmentWarning", () => ({ PolicyAssignmentWarning: () => null }));
jest.mock("@/components/audience/assignment/AssignPeopleModal", () => ({
  AssignPeopleModal: ({ isOpen, beforeAdding }: Pick<AssignPeopleModalProps, "isOpen" | "beforeAdding">) => {
    useEffect(() => { mockMounts.count += 1; }, []);
    return isOpen ? (
      <div>
        assign window
        <button type="button" onClick={() => void beforeAdding?.(["u1", "u2"], "2027-02-01", mockAdd).then(mockTaken)}>Add picked</button>
      </div>
    ) : null;
  },
}));

const person = (name: string, over: Partial<TimeOffPolicyAssignment> = {}) =>
  partialMock<TimeOffPolicyAssignment>({
    id: `a-${name}`, userId: `u-${name}`, person: { id: `u-${name}`, name }, status: TimeOffPolicyAssignmentStatus.Active,
    effectiveFrom: "2026-11-01", effectiveTo: null, balance: { left: 12, used: 4, waitsUntil: null }, ...over,
  });
const policy = partialMock<TimeOffPolicy>({ id: "p1", name: "Annual leave", color: "berry", unit: TimeOffPolicyUnit.Days, unlimitedQuota: false });
const tab = <PolicyPeopleTab policy={policy} isArchived={false} />;
const row = (name: string) => screen.getByText(name).closest<HTMLElement>("[role=row]")!;

beforeEach(() => {
  mockRights = ["PEOPLE.TIME_OFF_POLICIES EDIT", "PEOPLE.TIME_OFF MANAGE"];
  mockPeople = [
    person("Anna Bell"),
    person("Ben Cole", { balance: { left: 0, used: 0, waitsUntil: "2027-03-02" } }),
    person("Cara Dunn", { balance: null }),
    person("Dan Ray", { status: TimeOffPolicyAssignmentStatus.Ended, effectiveTo: "2026-12-01" }),
  ];
  mockEnd.mockReset().mockResolvedValue(undefined);
  mockAdjust.mockReset().mockResolvedValue({ adjusted: 2, skippedUserIds: [] });
});

describe("PolicyPeopleTab", () => {
  it("says what each person has, until when somebody waits, and nothing where the reader may not see it", () => {
    render(tab);
    expect(row("Anna Bell")).toHaveTextContent("1 Nov 202612 days · 4 used");
    expect(row("Ben Cole")).toHaveTextContent(/waits until 2 Mar/);
    expect(row("Cara Dunn")).toHaveTextContent("—");
    expect(screen.queryByText("Dan Ray")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Show 1 ended" }));
    expect(row("Dan Ray")).toHaveTextContent("Ended");
  });

  it("shows no days, not \"No limit\", before the policy starts for somebody", () => {
    mockPeople = [person("Eve Late", { effectiveFrom: "2999-01-01", balance: { left: null, used: null, waitsUntil: null } })];
    render(tab);
    expect(row("Eve Late")).toHaveTextContent("—");
    expect(row("Eve Late")).not.toHaveTextContent("No limit");
  });

  it("finds by name", () => {
    render(tab);
    fireEvent.change(screen.getByRole("textbox", { name: "Find a person" }), { target: { value: "ben" } });
    expect(screen.queryByText("Anna Bell")).toBeNull();
    fireEvent.change(screen.getByRole("textbox", { name: "Find a person" }), { target: { value: "Zoe" } });
    expect(screen.getByText("Nothing called “Zoe”")).toBeInTheDocument();
  });

  it("removes one person after asking, from a last day", async () => {
    render(tab);
    fireEvent.click(screen.getByRole("button", { name: "Remove Anna Bell from this policy" }));
    const question = screen.getByRole("alertdialog");
    expect(question).toHaveTextContent("Remove Anna Bell from Annual leave?");
    fireEvent.click(within(question).getByRole("button", { name: "Remove" }));
    await waitFor(() => expect(mockEnd).toHaveBeenCalledWith(expect.objectContaining({ assignmentId: "a-Anna Bell", policyId: "p1" })));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });

  it("removes somebody it has not started for at once, without a last day", async () => {
    mockPeople = [person("Eve Late", { effectiveFrom: "2999-01-01" })];
    render(tab);
    fireEvent.click(screen.getByRole("button", { name: "Remove Eve Late from this policy" }));
    const question = screen.getByRole("alertdialog");
    expect(question).toHaveTextContent("Annual leave has not started for this person");
    expect(question).not.toHaveTextContent("Last day");
    fireEvent.click(within(question).getByRole("button", { name: "Remove" }));
    await waitFor(() => expect(mockEnd).toHaveBeenCalledWith({ assignmentId: "a-Eve Late", policyId: "p1", effectiveTo: null }));
  });

  it("removes a mixed pick by its own rule each: a last day for whom it runs, at once for the rest", async () => {
    mockPeople = [person("Anna Bell"), person("Eve Late", { effectiveFrom: "2999-01-01" })];
    render(tab);
    for (const name of ["Anna Bell", "Eve Late"]) fireEvent.click(screen.getByRole("checkbox", { name: `Select ${name}` }));
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    const question = screen.getByRole("alertdialog");
    expect(question).toHaveTextContent("1 person it has not started for is removed at once");
    fireEvent.click(within(question).getByRole("button", { name: "Remove" }));
    await waitFor(() => expect(mockEnd).toHaveBeenCalledTimes(2));
    expect(mockEnd).toHaveBeenCalledWith({ assignmentId: "a-Eve Late", policyId: "p1", effectiveTo: null });
    expect(mockEnd).toHaveBeenCalledWith({ assignmentId: "a-Anna Bell", policyId: "p1", effectiveTo: expect.stringMatching(/^\d{4}-/) });
  });

  it("keeps asking about the ones a run could not remove", async () => {
    mockEnd.mockResolvedValueOnce(undefined).mockRejectedValue(new Error("Not today."));
    render(tab);
    for (const name of ["Anna Bell", "Ben Cole"]) fireEvent.click(screen.getByRole("checkbox", { name: `Select ${name}` }));
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    const question = screen.getByRole("alertdialog");
    expect(question).toHaveTextContent("Remove 2 people from Annual leave?");
    fireEvent.click(within(question).getByRole("button", { name: "Remove" }));
    await waitFor(() => expect(question).toHaveTextContent("Remove Ben Cole from Annual leave?"));
    fireEvent.click(within(question).getByRole("button", { name: "Remove" }));
    await waitFor(() => expect(mockEnd).toHaveBeenCalledTimes(3));
    expect(mockEnd).toHaveBeenLastCalledWith(expect.objectContaining({ assignmentId: "a-Ben Cole" }));
  });

  it("adjusts the ticked people's balances with a reason, showing what each comes to", async () => {
    render(tab);
    for (const name of ["Anna Bell", "Ben Cole"]) fireEvent.click(screen.getByRole("checkbox", { name: `Select ${name}` }));
    fireEvent.click(screen.getByRole("button", { name: "Adjust balance" }));
    const window = screen.getByRole("dialog");
    fireEvent.click(within(window).getByRole("radio", { name: "−" }));
    fireEvent.change(within(window).getByRole("textbox", { name: "Days" }), { target: { value: "2" } });
    expect(within(window).getByText("Anna Bell").closest("tr")).toHaveTextContent("Anna Bell12 days10 days");
    fireEvent.click(within(window).getByRole("button", { name: "Save" }));
    expect(mockAdjust).not.toHaveBeenCalled();
    fireEvent.change(within(window).getByRole("textbox", { name: "Reason" }), { target: { value: "Office closed" } });
    fireEvent.click(within(window).getByRole("button", { name: "Save" }));
    await waitFor(() => expect(mockAdjust).toHaveBeenCalledWith(expect.objectContaining({
      policyId: "p1", userIds: ["u-Anna Bell", "u-Ben Cole"], adjustmentAmount: -2, reason: "Office closed",
    })));
  });

  it("asks to save a balance change that is closed with something typed", async () => {
    render(tab);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Anna Bell" }));
    fireEvent.click(screen.getByRole("button", { name: "Adjust balance" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Days" }), { target: { value: "2" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Reason" }), { target: { value: "Office closed" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    const question = screen.getByRole("alertdialog", { name: "Save your changes?" });
    expect(question).toHaveTextContent("You have 2 unsaved changes");
    fireEvent.click(within(question).getByRole("button", { name: "Save" }));
    await waitFor(() => expect(mockAdjust).toHaveBeenCalledWith(expect.objectContaining({ adjustmentAmount: 2 })));
  });

  it("says under each person how far the change goes below the policy", () => {
    mockPeople = [
      person("Anna Bell", { balance: { left: 1, used: 0, waitsUntil: null, lowestAllowed: 0 } }),
      person("Ben Cole", { balance: { left: 1, used: 0, waitsUntil: null, lowestAllowed: -5 } }),
    ];
    render(tab);
    for (const name of ["Anna Bell", "Ben Cole"]) fireEvent.click(screen.getByRole("checkbox", { name: `Select ${name}` }));
    fireEvent.click(screen.getByRole("button", { name: "Adjust balance" }));
    const window = screen.getByRole("dialog");
    fireEvent.click(within(window).getByRole("radio", { name: "−" }));
    fireEvent.change(within(window).getByRole("textbox", { name: "Days" }), { target: { value: "2" } });
    expect(within(window).getByRole("status")).toHaveTextContent("This goes 1 day below what the policy allows. You can still save it");
    expect(within(window).getByText("Anna Bell").closest("tr")).toContainElement(within(window).getByRole("status"));
  });

  it("gives a reader nothing to tick, add or remove", () => {
    mockRights = [];
    render(tab);
    expect(screen.getByText("Anna Bell")).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.queryByRole("button", { name: /Add people|^Remove/ })).toBeNull();
  });

  it("asks about people who already have a policy of the kind before adding them", async () => {
    mockAsk.mockResolvedValueOnce({ sameType: null }).mockResolvedValue({
      sameType: { people: 2, person: null, policies: ["Old leave"], left: null, unit: TimeOffPolicyUnit.Days },
    });
    mockAdd.mockReset().mockResolvedValue(undefined);
    render(tab);
    fireEvent.click(screen.getByRole("button", { name: "Add people" }));
    fireEvent.click(screen.getByRole("button", { name: "Add picked" }));
    await waitFor(() => expect(mockTaken).toHaveBeenLastCalledWith(false));
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Add picked" }));
    const question = await screen.findByRole("dialog", { name: "2 people already have a policy of this kind" });
    expect(mockTaken).toHaveBeenLastCalledWith(true);
    fireEvent.click(within(question).getByRole("button", { name: "Switch" }));
    await waitFor(() => expect(mockAdd).toHaveBeenCalledWith({ firstPeriodGrant: null, switchPolicy: true }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("keeps the open window mounted when the first person turns the empty page into the list", () => {
    mockPeople = [];
    mockMounts.count = 0;
    const { rerender } = render(tab);
    expect(screen.getByText("No one has this policy yet")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add people" }));
    mockPeople = [person("Anna Bell")];
    rerender(<PolicyPeopleTab policy={policy} isArchived={false} />);
    expect(screen.getByText("assign window")).toBeInTheDocument();
    expect(mockMounts.count).toBe(1);
  });
});
