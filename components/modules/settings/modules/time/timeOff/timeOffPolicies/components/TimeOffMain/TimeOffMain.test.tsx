import { fireEvent, render, screen, within } from "@testing-library/react";
import { partialMock } from "@/test/types";
import type { LeaveType, TimeOffPolicy } from "@/models/timeOff";
import { LeaveTypeCategory, LeaveTypeIcon, LeaveTypeStatus } from "@/api/modules/timeOff/leaveTypes/dto";
import {
  TimeOffPolicyCountingMode,
  TimeOffPolicyPeriod,
  TimeOffPolicyRenewalType,
  TimeOffPolicyStatus,
  TimeOffPolicyUnit,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import type { PolicyDraft } from "@/api/modules/operations/propose/draftPolicy";
import { policyDraftHref } from "../policyDraftHandoff";
import { TimeOffMain } from "./TimeOffMain";

let mockTypes: LeaveType[] | undefined;
let mockPolicies: TimeOffPolicy[] | undefined;
let mockActions: string[] = [];
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: (_: string, action: string) => mockActions.includes(action) }));
jest.mock("@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveTypes", () => ({
  useLeaveTypes: () => ({ data: mockTypes, error: null }),
}));
jest.mock("../../hooks/useTimeOffPolicies", () => ({ useTimeOffPolicies: () => ({ data: mockPolicies, error: null }) }));
jest.mock("@/components/modules/settings/modules/time/timeOff/leaveTypes/components/CategoriesDialog", () => ({
  CategoriesDialog: () => <p>categories window</p>,
}));
jest.mock("./AddPolicy", () => ({
  AddPolicy: ({ category, from, written, onClose }: { category: LeaveType; from?: string; written?: { name?: string }; onClose: () => void }) => (
    <button type="button" onClick={onClose}>{`new in ${category.name}${from ? ` from ${from}` : ""}${written ? ` as ${written.name}` : ""}`}</button>
  ),
}));
let mockCountries: object[] = [];
jest.mock("@/components/modules/settings/modules/time/timeOff/leaveLaw/hooks", () => ({
  useLeaveLawCountries: () => ({ data: mockCountries, error: null }),
  useLeaveLawChanges: () => ({ data: [] }),
  useRemoveLeaveLawDrafts: () => ({ mutateAsync: jest.fn() }),
  useAddLeaveLawPolicies: () => ({ isPending: false, mutateAsync: jest.fn() }),
  useHideLeaveLawChange: () => ({ isPending: false, mutate: jest.fn() }),
}));

const type = (id: string, position: number, extra: Partial<LeaveType> = {}) =>
  partialMock<LeaveType>({
    id, name: id, position, icon: LeaveTypeIcon.Beach, status: LeaveTypeStatus.Active, category: LeaveTypeCategory.Other, ...extra,
  });
const policy = (id: string, leaveTypeId: string, extra: Partial<TimeOffPolicy> = {}) =>
  partialMock<TimeOffPolicy>({
    id, name: id, leaveTypeId, color: "rose", status: TimeOffPolicyStatus.Active, unit: TimeOffPolicyUnit.Days,
    countingMode: TimeOffPolicyCountingMode.WorkingDays, period: TimeOffPolicyPeriod.Year, yearlyQuota: 20, unlimitedQuota: false,
    renewalType: TimeOffPolicyRenewalType.YearlyFixedDate, renewalFixedDay: 1, renewalFixedMonth: 9, people: 34, ...extra,
  });

describe("TimeOffMain", () => {
  beforeEach(() => {
    mockActions = ["VIEW", "EDIT", "MANAGE"];
    mockCountries = [{ countryCode: "LT", own: true, policies: [] }];
    mockTypes = [type("Sick", 1), type("Vacation", 0), type("Old", 2, { status: LeaveTypeStatus.Archived })];
    mockPolicies = [
      policy("Annual leave", "Vacation"),
      policy("Study leave", "Vacation", { status: TimeOffPolicyStatus.Draft, people: 0, renewalType: TimeOffPolicyRenewalType.Anniversary }),
      policy("Summer days", "Vacation", { status: TimeOffPolicyStatus.Archived, archivedAt: "2025-08-31T10:00:00Z", people: 0 }),
      policy("Sick leave", "Sick", { unlimitedQuota: true, yearlyQuota: null }),
    ];
  });

  it("opens a policy drafted in the chat in its own category, once, and only for who may add one", () => {
    const left = () => new URLSearchParams(policyDraftHref({ categoryId: "Sick", policy: partialMock<PolicyDraft>({ name: "Recovery", days: 10 }) }).split("?")[1]).get("draft")!;
    const { unmount } = render(<TimeOffMain category="Vacation" draft={left()} />);
    fireEvent.click(screen.getByRole("button", { name: "new in Sick as Recovery" }));
    expect(screen.queryByText(/^new in/)).not.toBeInTheDocument();
    unmount();
    mockActions = ["VIEW"];
    render(<TimeOffMain draft={left()} />);
    expect(screen.queryByText(/^new in/)).not.toBeInTheDocument();
  });

  it("opens on the first category in the order set for them, archived ones left out", () => {
    render(<TimeOffMain />);
    const tabs = within(screen.getByRole("navigation", { name: "Categories" })).getAllByRole("link");
    expect(tabs.map((one) => one.textContent)).toEqual(["Vacation2", "Sick1"]);
    expect(tabs[0]).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Annual leave" })).toHaveAttribute(
      "href", "/settings/time/leave-type/Vacation/policies/Annual leave",
    );
  });

  it("says each policy's amount, people and renewal", () => {
    render(<TimeOffMain />);
    const [annual, study] = within(screen.getByRole("list", { name: "Policies" })).getAllByRole("listitem");
    expect(annual).toHaveTextContent("20working days a year34people1 Seprenews");
    expect(study).toHaveTextContent("Draft20working days a year—nobody yetStart datetheir year starts");
  });

  it("reads long leave given once in years and weeks, and a yearly amount in days", () => {
    const long = { countingMode: TimeOffPolicyCountingMode.CalendarDays, renewalType: TimeOffPolicyRenewalType.Manual };
    mockPolicies = [
      policy("Parental", "Vacation", { ...long, yearlyQuota: 1080 }),
      policy("Maternity", "Vacation", { ...long, yearlyQuota: 98 }),
      policy("Paternity", "Vacation", { ...long, yearlyQuota: 15 }),
      policy("Annual", "Vacation", { countingMode: TimeOffPolicyCountingMode.CalendarDays, yearlyQuota: 28 }),
    ];
    render(<TimeOffMain />);
    const row = (name: string) => screen.getByRole("link", { name }).closest("li");
    expect(row("Parental")).toHaveTextContent("3 yearsonce");
    expect(row("Maternity")).toHaveTextContent("14 weeksonce");
    expect(row("Paternity")).toHaveTextContent("15days once");
    expect(row("Annual")).toHaveTextContent("28days a year");
  });

  it("shows a policy without a limit as taken when needed", () => {
    render(<TimeOffMain category="Sick" />);
    expect(screen.getByRole("listitem")).toHaveTextContent("No limittaken when needed");
  });

  it("says how long a day for a holiday can be used, and that it comes with each holiday", () => {
    mockPolicies = [
      policy("Days in lieu", "Vacation", {
        forHolidays: true, takeLaterTerm: "LAW", takeLaterLaw: { countryCode: "LU", months: 3, others: false }, yearlyQuota: 0,
      }),
      policy("Holiday days", "Vacation", { forHolidays: true, takeLaterTerm: "NO_LIMIT", yearlyQuota: 0 }),
    ];
    render(<TimeOffMain />);
    const [law, endless] = screen.getAllByRole("listitem").slice(-2);
    expect(law).toHaveTextContent("1 dayfor each holiday on a day off34people3 monthsto use each day");
    expect(endless).toHaveTextContent("No limitto use each day");
  });

  it("switches to the archived policies of the category and back", () => {
    render(<TimeOffMain />);
    fireEvent.click(screen.getByRole("button", { name: "Archived 1" }));
    expect(screen.getByRole("listitem")).toHaveTextContent("Summer days");
    fireEvent.click(screen.getByRole("button", { pressed: true }));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("adds a policy in the category on show", () => {
    render(<TimeOffMain category="Sick" />);
    fireEvent.click(screen.getByRole("button", { name: "Add policy" }));
    expect(screen.getByText("new in Sick")).toBeInTheDocument();
  });

  it("leaves a view-only reader the list and nothing that writes", () => {
    mockActions = ["VIEW"];
    mockPolicies = [];
    render(<TimeOffMain />);
    expect(screen.getByText("No policies in Vacation yet")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("greets with the drafts of the country's law until a policy is turned on", () => {
    const law = (id: string, status: TimeOffPolicyStatus) => policy(id, "Vacation", { lawCountry: "LT", status });
    const note = "Your policies from Lithuania’s law are ready";
    mockPolicies = [law("Annual", TimeOffPolicyStatus.Draft), law("Study", TimeOffPolicyStatus.Draft)];
    const { rerender } = render(<TimeOffMain />);
    expect(screen.getByText(note)).toBeInTheDocument();
    mockPolicies = [law("Annual", TimeOffPolicyStatus.Active), law("Study", TimeOffPolicyStatus.Draft)];
    rerender(<TimeOffMain />);
    expect(screen.queryByText(note)).toBeNull();
    mockPolicies = [law("Annual", TimeOffPolicyStatus.Draft), policy("Own", "Vacation")];
    rerender(<TimeOffMain />);
    expect(screen.queryByText(note)).toBeNull();
    mockPolicies = [law("Annual", TimeOffPolicyStatus.Draft), policy("Copy", "Vacation", { status: TimeOffPolicyStatus.Draft })];
    rerender(<TimeOffMain />);
    expect(screen.getByText(note)).toBeInTheDocument();
  });

  it("names no country when the drafts follow the laws of several", () => {
    const law = (id: string, lawCountry: string) => policy(id, "Vacation", { lawCountry, status: TimeOffPolicyStatus.Draft });
    mockPolicies = [law("Annual", "LT"), law("Study", "PL")];
    render(<TimeOffMain />);
    expect(screen.getByText("Your policies are ready")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "start from scratch" }));
    expect(screen.getByRole("heading", { name: "Remove 2 drafts?" })).toBeInTheDocument();
    expect(screen.getByText("They came from the laws of your countries, and nobody uses them yet. You can add them again at any time.")).toBeInTheDocument();
  });

  it("offers the ways to start while there is no policy, a country's law only when one is ready", () => {
    mockPolicies = [];
    const { unmount } = render(<TimeOffMain />);
    fireEvent.click(screen.getByRole("button", { name: "From a country’s law" }));
    expect(screen.getByText("new in Vacation from law")).toBeInTheDocument();
    unmount();
    mockCountries = [];
    render(<TimeOffMain />);
    expect(screen.queryByRole("button", { name: "From a country’s law" })).toBeNull();
    expect(screen.getByRole("button", { name: "From scratch" })).toBeInTheDocument();
  });

  it("says a leave given once is not a yearly one", () => {
    mockPolicies = [policy("Paternity", "Vacation", { renewalType: TimeOffPolicyRenewalType.Manual, yearlyQuota: 10 })];
    render(<TimeOffMain />);
    expect(screen.getByRole("listitem", { name: "" })).toHaveTextContent("10working days once34peopleOncenot renewed");
  });

  it("puts the categories that do not fit under More", () => {
    mockTypes = Array.from({ length: 8 }, (_, i) => type(`C${i}`, i));
    render(<TimeOffMain />);
    expect(within(screen.getByRole("navigation", { name: "Categories" })).getAllByRole("link")).toHaveLength(5);
    expect(screen.getByRole("button", { name: "More 3" })).toBeInTheDocument();
  });
});
