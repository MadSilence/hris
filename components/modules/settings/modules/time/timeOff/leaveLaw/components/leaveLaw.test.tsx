import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { LeaveLawChangeDTO, LeaveLawCountryDTO } from "@/api/modules/timeOff/leaveLaw/dto";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto";
import { TimeOffPolicyCountingMode, TimeOffPolicyPeriod } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { CountryPickerDialog } from "./CountryPickerDialog";
import { LawChangedNotes, LawDraftsNote } from "./LawNotes";

let mockCountries: LeaveLawCountryDTO[] = [];
let mockChanges: LeaveLawChangeDTO[] = [];
const mockAdd = jest.fn();
const mockRemove = jest.fn();
const mockHide = jest.fn();
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn(), showError: jest.fn() }));
jest.mock("../hooks", () => ({
  useLeaveLawCountries: () => ({ data: mockCountries, error: null }),
  useLeaveLawChanges: () => ({ data: mockChanges }),
  useAddLeaveLawPolicies: () => ({ isPending: false, mutateAsync: mockAdd }),
  useRemoveLeaveLawDrafts: () => ({ mutateAsync: mockRemove }),
  useHideLeaveLawChange: () => ({ isPending: false, mutate: mockHide }),
}));

const law = (key: string, extra: object = {}) =>
  ({ key, name: key, category: LeaveTypeCategory.Vacation, line: `${key} line`, paid: true, ownChoice: false, added: false, days: 20, per: "YEAR" as const, counting: "WORKING_DAYS" as const,
  carryOver: null, waitMonths: null, paidFirstDays: null, noteFromDay: null, ...extra });
const change = (extra: Partial<LeaveLawChangeDTO> = {}): LeaveLawChangeDTO => ({
  policyId: "p1", leaveTypeId: "vac", policyName: "Annual leave", color: "berry",
  counting: TimeOffPolicyCountingMode.WorkingDays, period: TimeOffPolicyPeriod.Year, once: false,
  countryCode: "LT", lawFrom: "2027-01-01", changes: [{ part: "DAYS", field: "yearlyQuota", was: 20, now: 22 }],
  people: 34, peopleGiven: 34, daysGiven: 2, givenAlike: true, ...extra,
});
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  jest.clearAllMocks();
  mockAdd.mockResolvedValue(undefined);
  mockRemove.mockResolvedValue(undefined);
  mockCountries = [
    { countryCode: "DE", own: true, policies: [law("Annual leave", { added: true }), law("Sick leave"), law("Unpaid leave")] },
    { countryCode: "FR", own: false, policies: [law("Congé")] },
  ];
});

describe("picking a country", () => {
  const open = () => {
    const onClose = jest.fn();
    render(<CountryPickerDialog title="Pick another country" nextTo="LT" onClose={onClose} />);
    return onClose;
  };

  it("offers the company's countries, and the others only when asked for", () => {
    open();
    expect(screen.getByRole("button", { name: "Germany" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "France" })).toBeNull();
    press("Show all countries");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "fra" } });
    expect(screen.getByRole("button", { name: "France" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Germany" })).toHaveLength(1);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "zz" } });
    expect(screen.getByText("Nothing called “zz”")).toBeInTheDocument();
  });

  it("adds what is picked and leaves alone what the company has", async () => {
    const onClose = open();
    press("Germany");
    expect(screen.getByRole("checkbox", { name: "Annual leave" })).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox", { name: "Unpaid leave" }));
    press("Add 1 policy");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mockAdd).toHaveBeenCalledWith({ countryCode: "DE", keys: ["Sick leave"] });
  });

  it("keeps the window and says why when adding is refused", async () => {
    mockAdd.mockRejectedValue(new Error("Not today."));
    const onClose = open();
    press("Germany");
    press("Add 2 policies");
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("the first visit", () => {
  it("removes the drafts only after asking", async () => {
    render(<LawDraftsNote countryCode="LT" count={6} onPickCountry={jest.fn()} />);
    expect(screen.getByText("Your policies from Lithuania’s law are ready")).toBeInTheDocument();
    press("start from scratch");
    expect(mockRemove).not.toHaveBeenCalled();
    press("Remove");
    await waitFor(() => expect(mockRemove).toHaveBeenCalled());
  });
});

describe("a law that changed", () => {
  it("says what one policy gives now and who got days", () => {
    mockChanges = [change()];
    render(<LawChangedNotes canHide />);
    expect(screen.getByText(
      "Annual leave is now 22 working days a year, it was 20. Your policy is updated and 34 people got 2 more days.",
    )).toBeInTheDocument();
    press("See what changed");
    const window = within(screen.getByRole("dialog"));
    expect(window.getByText(/raised the legal minimum/)).toBeInTheDocument();
    expect(window.getByText("34 people got 2 more days")).toBeInTheDocument();
    expect(window.getByRole("link", { name: "Open Annual leave" })).toHaveAttribute("href", "/settings/time/leave-type/vac/policies/p1");
  });

  it("says nobody loses days when the law gives fewer", () => {
    mockChanges = [change({ changes: [{ part: "DAYS", field: "yearlyQuota", was: 22, now: 20 }], peopleGiven: 0, daysGiven: 0 })];
    render(<LawChangedNotes canHide />);
    expect(screen.getByText(/it was 22\. Nobody loses days they already have\./)).toBeInTheDocument();
    press("See what changed");
    expect(screen.getByText("34 people keep the days they have now")).toBeInTheDocument();
    expect(screen.getByText("From their next year")).toBeInTheDocument();
    expect(screen.getByText(/Want to keep 22 days\?/)).toBeInTheDocument();
  });

  it("tells one country's changes of one day together and hides them together", () => {
    mockChanges = [change(), change({ policyId: "p2", policyName: "Sick leave" }), change({ policyId: "p3", countryCode: "DE" })];
    render(<LawChangedNotes canHide />);
    expect(screen.getByText("2 policies are updated: Annual leave and Sick leave.")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Hide for everyone" })[0]);
    expect(mockHide).toHaveBeenCalledWith({ countryCode: "LT", lawFrom: "2027-01-01" }, expect.anything());
  });

  it("gives a view-only reader the note without hiding it", () => {
    mockChanges = [change()];
    render(<LawChangedNotes canHide={false} />);
    expect(screen.queryByRole("button", { name: "Hide for everyone" })).toBeNull();
  });
});
