import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { partialMock } from "@/test/types";
import type { EmployeeTimeOffBalance, TimeOffApproverPreview, TimeOffPolicy, TimeOffRequest, TimeOffRequestDuration } from "@/models/timeOff";
import { ActionError } from "@/lib/errors/ActionError";
import { TimeOffPolicyCountingMode, TimeOffPolicyStatus, TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffDayPart, TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";
import { TimeOffRequestUnit } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";
import { useTimeOffRequestDuration } from "@/components/modules/timeOff/requests/hooks/useTimeOffRequestDuration";
import type { TimeOffBusyDayDTO } from "@/api/modules/timeOff/timeOffBusyTimes/dto";
import { RequestTimeOffModal } from "./RequestTimeOffModal";
import { onDay } from "@/test/onDay";

onDay("2026-12-07");

let mockMe = "u1";
const mockCheckFirst = jest.fn().mockResolvedValue(false);
let mockApprovers: TimeOffApproverPreview | undefined;
let mockApproversAnyway: TimeOffApproverPreview | undefined;
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: mockMe }),
}));
jest.mock("@/components/hooks/useCompanyToday", () => ({
  useCompanyToday: () => jest.requireActual("@/lib/date").dateToISO(new Date()),
}));
jest.mock("@/components/modules/timeOff/requests/hooks/useTimeOffRequestDuration", () => ({
  useTimeOffRequestDuration: jest.fn(),
}));
const createRequest = jest.fn();
const editRequest = jest.fn();
jest.mock("@/components/modules/timeOff/requests/hooks/useCreateTimeOffRequest", () => ({
  useCreateTimeOffRequest: () => ({ isPending: false, mutateAsync: createRequest }),
}));
jest.mock("@/components/modules/timeOff/requests/hooks/useEditTimeOffRequest", () => ({
  useEditTimeOffRequest: () => ({ isPending: false, mutateAsync: editRequest }),
}));
jest.mock("@/components/modules/timeOff/requests/hooks/useTimeOffApproverPreview", () => ({
  useTimeOffApproverPreview: (assignmentId: string | undefined, against?: boolean) => ({
    data: assignmentId ? (against ? mockApproversAnyway : mockApprovers) : undefined,
  }),
}));
jest.mock("@/components/modules/timeOff/requests/hooks/useTimeOffRequestsByUser", () => ({
  useTimeOffRequestsByUser: () => ({ data: [] }),
}));
jest.mock("@/components/modules/publicHolidays/data", () => ({
  useUserPublicHolidays: () => ({ data: [] }),
}));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({
  useCompanyData: () => ({ company: undefined }),
}));
jest.mock("@/components/modules/home/hooks/useCheckFirstTimeOff", () => ({ useCheckFirstTimeOff: () => mockCheckFirst }));
jest.mock("@/components/modules/timeOff/AlsoOff", () => ({ AlsoOff: () => null }));
let mockBusyDays: TimeOffBusyDayDTO[] = [];
jest.mock("@/components/modules/timeOff/data/useTimeOffBusyTimes", () => ({
  useTimeOffBusyDays: () => ({ data: mockBusyDays }),
}));
jest.mock("@/components/modules/timeOff/LeaveMonthGrid", () => ({
  LeaveMonthGrid: ({ onDayClick }: { onDayClick?: (iso: string) => void }) => (
    <button type="button" onClick={() => onDayClick?.("2026-12-08")}>
      pick 8 Dec
    </button>
  ),
}));

const duration = jest.mocked(useTimeOffRequestDuration);

const balance = partialMock<EmployeeTimeOffBalance>({
  id: "b1",
  assignmentId: "a1",
  policyId: "p1",
  periodStart: "2026-01-01",
  periodEnd: null,
  currentBalance: 20,
  availableBalance: 20,
});
const policyMap = new Map<string, TimeOffPolicy>([
  ["p1", partialMock<TimeOffPolicy>({ id: "p1", name: "Annual leave", unlimitedQuota: false })],
]);

const open = (extra: Partial<React.ComponentProps<typeof RequestTimeOffModal>> = {}) =>
  render(
    <RequestTimeOffModal
      isOpen
      userId="u1"
      balances={[balance]}
      policyMap={policyMap}
      initialStartDate="2026-11-20"
      initialEndDate="2026-11-24"
      onCloseAction={jest.fn()}
      {...extra}
    />,
  );

describe("RequestTimeOffModal", () => {
  beforeEach(() => duration.mockReset());

  it("picks nothing when the person has several policies of the type, and says what is left on each", () => {
    duration.mockReturnValue(partialMock<ReturnType<typeof useTimeOffRequestDuration>>({ data: undefined }));
    const policies = new Map(["p1", "p2"].map((id) => [
      id, partialMock<TimeOffPolicy>({ id, name: `Leave ${id}`, leaveTypeId: "annual", unlimitedQuota: false }),
    ] as const));
    open({ policyMap: policies, balances: [balance, { ...balance, id: "b2", assignmentId: "a2", policyId: "p2", availableBalance: 4 }] });
    fireEvent.click(screen.getByRole("combobox"));
    expect(screen.getByText("20 days left")).toBeInTheDocument();
    expect(screen.getByText("4 days left")).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveValue("");
  });

  it("does not offer a policy that is off or archived", () => {
    duration.mockReturnValue(partialMock<ReturnType<typeof useTimeOffRequestDuration>>({ data: undefined }));
    const policies = new Map(([["p1", TimeOffPolicyStatus.Off], ["p2", TimeOffPolicyStatus.Active], ["p3", TimeOffPolicyStatus.Archived]] as const).map(
      ([id, status]) => [id, partialMock<TimeOffPolicy>({ id, status, name: `Leave ${id}`, unlimitedQuota: false })] as const));
    open({ policyMap: policies, balances: ["p1", "p2", "p3"].map((policyId) => ({ ...balance, id: policyId, assignmentId: policyId, policyId })) });
    fireEvent.click(screen.getByRole("combobox"));
    expect(screen.getAllByRole("option").map((one) => one.textContent)).toEqual(["Leave p2"]);
  });

  it("does not offer a policy they are no longer on", () => {
    duration.mockReturnValue(partialMock<ReturnType<typeof useTimeOffRequestDuration>>({ data: undefined }));
    const policies = new Map(["p1", "p2", "p3"].map((id) =>
      [id, partialMock<TimeOffPolicy>({ id, name: `Leave ${id}`, unlimitedQuota: false })] as const));
    open({ policyMap: policies, balances: ["p1", "p2", "p3"].map((policyId) =>
      ({ ...balance, id: policyId, assignmentId: policyId, policyId, ended: policyId === "p1" })) });
    fireEvent.click(screen.getByRole("combobox"));
    expect(screen.getAllByRole("option").map((one) => one.textContent?.slice(0, 8))).toEqual(["Leave p2", "Leave p3"]);
  });

  it("shows the count as loading until the server answers — no calendar-day estimate", () => {
    duration.mockReturnValue(partialMock({ data: undefined, isError: false }));
    open();
    expect(document.querySelector('[data-slot="skeleton"]')).not.toBeNull();
    // Five calendar days are picked; nothing may guess "5" before the server counts them.
    expect(screen.queryByText(/5/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Request time off" })).toBeInTheDocument();
  });

  it("shows the server's count once it answers", () => {
    duration.mockReturnValue(
      partialMock({
        data: { amount: 3, countingMode: TimeOffPolicyCountingMode.WorkingDays, halfDayHolidays: [] },
        isError: false,
      }),
    );
    open();
    expect(document.querySelector('[data-slot="skeleton"]')).toBeNull();
    expect(screen.getByRole("button", { name: "Request 3 days" })).toBeInTheDocument();
  });

  const heldDay = (extra: Partial<TimeOffBusyDayDTO>): TimeOffBusyDayDTO => ({
    date: "2026-11-20", name: "Year-end close", note: null, stops: true, closed: true, away: 0, group: null, ...extra,
  });
  const counted = () =>
    duration.mockReturnValue(partialMock({
      data: { amount: 3, countingMode: TimeOffPolicyCountingMode.WorkingDays, halfDayHolidays: [] }, isError: false,
    }));

  it("takes the request button away over closed days and says which they are", () => {
    counted();
    mockBusyDays = [heldDay({})];
    open();
    expect(screen.getByText("Nobody can take off 20 Nov.")).toBeInTheDocument();
    expect(screen.getByText(/Year-end close\. Pick days before or after it\./)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Request/ })).not.toBeInTheDocument();
    mockBusyDays = [];
  });

  it("lets a person ask over a limit that only warns, saying who is away", () => {
    counted();
    mockBusyDays = [heldDay({ stops: false, closed: false, away: 2, group: "Design" })];
    open();
    expect(screen.getByText("2 people from Design are already off on 20 Nov.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Request 3 days" })).toBeInTheDocument();
    mockBusyDays = [];
  });

  const bookedLeave = (sameType: boolean, filed = [{ startDate: "2026-11-23", endDate: "2026-11-24" }]) =>
    duration.mockReturnValue(
      partialMock({
        data: {
          amount: 2,
          countingMode: TimeOffPolicyCountingMode.WorkingDays,
          booked: [{
            policyName: sameType ? "Annual leave" : "Sick leave", startDate: "2026-11-18", endDate: "2026-11-20",
            status: TimeOffRequestStatus.Approved, days: 3, sameType,
          }],
          filed,
        },
        isError: false,
      }),
    );

  it("leaves days booked as the same leave alone and says which days the request covers", () => {
    bookedLeave(true);
    open();
    expect(screen.getByText("3 days are already booked")).toBeInTheDocument();
    expect(screen.getByText("Wed, 18 – Fri, 20 Nov · Annual leave, approved")).toBeInTheDocument();
    expect(screen.getByText("They stay as they are. This request covers Mon, 23 – Tue, 24 Nov.")).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "What to do with these days" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Request 2 days" })).toBeInTheDocument();
  });

  it("asks what to do with days of another leave, takes them over by default and sends the choice", async () => {
    bookedLeave(false);
    createRequest.mockReset().mockResolvedValue({ data: {} });
    open();
    expect(screen.getByText("3 days are already Sick leave")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Make them Annual leave" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Sick leave gets 3 days back.")).toBeInTheDocument();
    expect(duration.mock.lastCall?.[4]).toBe("TAKE_OVER");

    fireEvent.click(screen.getByRole("button", { name: "Keep Sick leave" }));
    expect(duration.mock.lastCall?.[4]).toBe("KEEP");
    expect(screen.getByText("They stay as they are. This request covers Mon, 23 – Tue, 24 Nov.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Request 2 days" }));
    await waitFor(() => expect(createRequest).toHaveBeenCalledWith(expect.objectContaining({ onOverlap: "KEEP" })));
  });

  const acrossNewYear = (thisYear: { amount: number; available: number }, nextYear: { amount: number; available: number }) =>
    duration.mockReturnValue(
      partialMock({
        data: {
          amount: thisYear.amount + nextYear.amount,
          countingMode: TimeOffPolicyCountingMode.WorkingDays,
          halfDayHolidays: [],
          periods: [
            { balanceId: "b1", periodStart: "2026-01-01", periodEnd: "2026-12-31", ...thisYear },
            { balanceId: null, periodStart: "2027-01-01", periodEnd: "2027-12-31", ...nextYear },
          ],
          brokenRules: [{ year: "2026", ...thisYear }, { year: "2027", ...nextYear }].filter((p) => p.amount > p.available).map((p) => ({
            rule: "BALANCE" as const, limit: 0, actual: p.amount, available: p.available, unit: "DAYS" as const,
            periodStart: `${p.year}-01-01`, periodEnd: `${p.year}-12-31`,
          })),
        },
        isError: false,
      }),
    );

  it("shows one balance row across the period boundary: the whole change, the next year's share, this year's figure", () => {
    acrossNewYear({ amount: 2, available: 25 }, { amount: 1, available: 25 });
    open({ initialStartDate: "2026-12-30", initialEndDate: "2027-01-04" });

    const rows = document.querySelectorAll(".rounded-tint");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toHaveTextContent("−3 working days");
    expect(rows[0]).toHaveTextContent("1 of them comes from 2027");
    expect(rows[0]).toHaveTextContent("23");
    expect(rows[0]).toHaveTextContent("days left in 2026");
    expect(screen.getByRole("button", { name: "Request 3 days" })).toBeInTheDocument();
  });

  it("goes below zero when this year is short — what next year holds does not make up for it", () => {
    acrossNewYear({ amount: 3, available: 2 }, { amount: 2, available: 25 });
    open({ initialStartDate: "2026-12-29", initialEndDate: "2027-01-04" });

    const rows = document.querySelectorAll(".rounded-tint");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toHaveTextContent("−1");
    expect(screen.getByRole("alert")).toHaveTextContent("Below zero in 2026");
  });

  it("says which year is short when it is the next one, this year's figure as it is", () => {
    acrossNewYear({ amount: 1, available: 10 }, { amount: 2, available: 1 });
    open({ initialStartDate: "2026-12-31", initialEndDate: "2027-01-04" });

    const rows = document.querySelectorAll(".rounded-tint");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toHaveTextContent("2 of them come from 2027");
    expect(rows[0]).toHaveTextContent("9");
    expect(screen.getByRole("alert")).toHaveTextContent(/Below zero in 2027.*1 day/);
  });

  const inPeriods = (periods: { balanceId: string | null; year: number; amount: number; available: number }[]) =>
    duration.mockReturnValue(
      partialMock({
        data: {
          amount: periods.reduce((sum, p) => sum + p.amount, 0),
          countingMode: TimeOffPolicyCountingMode.WorkingDays,
          halfDayHolidays: [],
          periods: periods.map(({ year, ...p }) => ({ ...p, periodStart: `${year}-01-01`, periodEnd: `${year}-12-31` })),
          brokenRules: periods.filter((p) => p.amount > p.available).map(({ year, amount, available }) => ({
            rule: "BALANCE" as const, limit: 0, actual: amount, available, unit: "DAYS" as const,
            periodStart: `${year}-01-01`, periodEnd: `${year}-12-31`,
          })),
        },
        isError: false,
      }),
    );

  it("checks a request wholly in the next year against that year, and names it", () => {
    inPeriods([{ balanceId: null, year: 2027, amount: 3, available: 25 }]);
    open({ initialStartDate: "2027-02-01", initialEndDate: "2027-02-03" });

    const row = document.querySelector(".rounded-tint");
    expect(row).toHaveTextContent("22");
    expect(row).toHaveTextContent("days left in 2027");
    expect(row).not.toHaveTextContent("come from");
  });

  it("says what every later year gives when leave runs over three, and which one is short", () => {
    inPeriods([
      { balanceId: "b1", year: 2026, amount: 2, available: 10 },
      { balanceId: "b2", year: 2027, amount: 260, available: 300 },
      { balanceId: null, year: 2028, amount: 30, available: 25 },
    ]);
    open({ initialStartDate: "2026-12-30", initialEndDate: "2028-02-10" });

    const row = document.querySelector(".rounded-tint");
    expect(row).toHaveTextContent("260 of them come from 2027");
    expect(row).toHaveTextContent("30 of them come from 2028");
    expect(screen.getByRole("alert")).toHaveTextContent(/Below zero in 2028.*5 days/);
    expect(row).toHaveTextContent("days left in 2026");
  });

  describe("a rule of the policy is broken", () => {
    const short = { rule: "BALANCE" as const, limit: 0, actual: 21, available: 18, unit: "DAYS" as const };
    const late = { rule: "NOTICE" as const, limit: 14, actual: 4, unit: "DAYS" as const };
    const long = { rule: "LONGEST" as const, limit: 10, actual: 21, unit: "DAYS" as const };
    const answer = (over: Partial<TimeOffRequestDuration>): TimeOffRequestDuration => ({
      amount: 21,
      countingMode: TimeOffPolicyCountingMode.WorkingDays,
      halfDayHolidays: [],
      periods: [{ balanceId: "b1", periodStart: "2026-01-01", periodEnd: null, amount: 21, available: 18 }],
      ruleBreaks: "ASK_ANYWAY",
      asksAnyway: true,
      ...over,
    });
    const counts = (over: Partial<TimeOffRequestDuration>) => duration.mockReturnValue(partialMock({ data: answer(over), isError: false }));
    const lena = { userId: "m", name: "Lena Novak", givenName: "Lena", avatarUrl: null };

    beforeEach(() => {
      createRequest.mockReset().mockResolvedValue({});
      editRequest.mockReset().mockResolvedValue({});
      mockApprovers = { deciders: [lena], steps: [lena], ordered: true };
      mockApproversAnyway = mockApprovers;
    });
    afterEach(() => {
      mockApprovers = undefined;
      mockApproversAnyway = undefined;
    });

    it("says it under the balance and sends it as asked anyway", async () => {
      counts({ brokenRules: [short] });
      open();
      expect(screen.getByRole("alert")).toHaveTextContent(/^Outside the policyBelow zero3 daysnone allowed$/);
      expect(document.querySelector(".rounded-tint")).toHaveTextContent("−3");
      expect(screen.getByText("Lena Novak").closest("p")).toHaveTextContent("Goes to Lena Novak");
      fireEvent.click(screen.getByRole("button", { name: "Request anyway" }));
      await waitFor(() => expect(createRequest).toHaveBeenCalledWith(expect.objectContaining({ askAnyway: true })));
    });

    it("gives every rule a row", () => {
      counts({ brokenRules: [late, long], periods: [{ balanceId: "b1", periodStart: "2026-01-01", periodEnd: null, amount: 21, available: 32 }] });
      open();
      expect(screen.getAllByRole("listitem").map((row) => row.textContent)).toEqual(["Asked ahead4 daysneeds 14", "In a row21 daysup to 10"]);
      expect(document.querySelector(".rounded-tint")).toHaveTextContent("11");
    });

    it("says the rules the way a floor, a wait and somebody else's leave need", () => {
      counts({
        brokenRules: [
          { ...short, limit: -2 },
          { rule: "WAITING_PERIOD", limit: 3, unit: "MONTHS", date: "2027-03-12" },
        ],
      });
      open({ forName: "Rūta" });
      expect(screen.getByText("Below zero").closest("li")).toHaveTextContent("Below zero3 daysup to 2");
      expect(screen.getByText("Rūta can ask from").closest("li")).toHaveTextContent(/12 Mar.*after 3 months$/);
    });

    it("sends nothing where the policy stops it, and says so beside the button", () => {
      counts({ brokenRules: [short], ruleBreaks: "STOP" });
      open();
      expect(screen.queryByRole("button", { name: /^Request/ })).not.toBeInTheDocument();
      expect(screen.getByRole("alert")).toHaveTextContent("Below zero");
      expect(screen.getByText("Annual leave doesn’t allow this")).toBeInTheDocument();
      expect(screen.queryByText("Lena Novak")).not.toBeInTheDocument();
    });

    it("shows a window that the request is on its way, with whom it waits for, and tells of a first time off instead of sent", async () => {
      createRequest.mockReset().mockResolvedValue({ data: {} });
      const onCloseAction = jest.fn();
      counts({ brokenRules: [short] });
      open({ onCloseAction });
      fireEvent.click(screen.getByRole("button", { name: "Request anyway" }));
      expect(await screen.findByText(/on its way/i)).toBeInTheDocument();
      expect(onCloseAction).not.toHaveBeenCalled();
      expect(mockCheckFirst).not.toHaveBeenCalled();
    });

    it("names several approvers by first name, in their order", () => {
      const person = (givenName: string) => ({ userId: givenName, name: `${givenName} Stone`, givenName, avatarUrl: null });
      const steps = [person("Mary"), person("Peter"), person("Ana"), person("Tom")];
      mockApprovers = mockApproversAnyway = { deciders: [steps[0]], steps, ordered: true };
      counts({ brokenRules: [short] });
      open();
      expect(screen.getByText("Mary").closest("p")).toHaveTextContent("Goes to Mary, then Peter, then Ana, then Tom");
    });

    it("names who answers it on a policy that asks nobody", () => {
      mockApprovers = { deciders: [], steps: [], ordered: false };
      counts({ brokenRules: [short] });
      open();
      expect(screen.getByText("Lena Novak").closest("p")).toHaveTextContent("Goes to Lena Novak");
    });

    it("says nothing over a balance the policy lets go below zero", () => {
      counts({ brokenRules: [], asksAnyway: false });
      open();
      expect(screen.queryByText("Outside the policy")).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Request 21 days" })).toBeInTheDocument();
    });

    it("lets the box say what the server refused before the count came", async () => {
      const refetch = jest.fn().mockResolvedValue({ data: answer({ brokenRules: [short] }) });
      duration.mockReturnValue(partialMock({ data: undefined, isError: false, refetch }));
      createRequest.mockRejectedValue(new ActionError({ code: "TORQ00009", errorMessage: "Not enough days" }));
      open();
      fireEvent.click(screen.getByRole("button", { name: "Request time off" }));
      await waitFor(() => expect(refetch).toHaveBeenCalled());
      expect(screen.queryByText("Not enough days")).not.toBeInTheDocument();
    });

    it("asks of an edit only about what the new dates add", async () => {
      const editing = partialMock<TimeOffRequest>({
        id: "r1", assignmentId: "a1", balanceId: "b1", startDate: "2026-11-20", endDate: "2026-11-24",
        status: TimeOffRequestStatus.Pending, requestedAmount: 21, reason: null,
      });
      counts({ brokenRules: [late], asksAnyway: false });
      const { unmount } = open({ editing });
      expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
      unmount();

      counts({ brokenRules: [late, long], asksAnyway: true });
      open({ editing });
      fireEvent.click(screen.getByRole("button", { name: "Save anyway" }));
      await waitFor(() => expect(editRequest).toHaveBeenCalledWith(expect.objectContaining({ askAnyway: true })));
      expect(duration).toHaveBeenLastCalledWith("a1", "2026-11-20", "2026-11-24", expect.anything(), undefined, "r1");
    });
  });

  it("says the count failed rather than shimmering for ever", () => {
    duration.mockReturnValue(partialMock({ data: undefined, isError: true }));
    open();
    expect(document.querySelector('[data-slot="skeleton"]')).toBeNull();
    expect(screen.getByText("We couldn’t count the days")).toBeInTheDocument();
  });

  it("offers to tell the person only on somebody else's leave, and not unless it is ticked", async () => {
    duration.mockReturnValue(
      partialMock({
        data: { amount: 3, countingMode: TimeOffPolicyCountingMode.WorkingDays, halfDayHolidays: [] },
        isError: false,
      }),
    );
    const editing = partialMock<TimeOffRequest>({
      id: "r1", assignmentId: "a1", balanceId: "b1", startDate: "2026-11-20", endDate: "2026-11-24",
      status: TimeOffRequestStatus.Pending, requestedAmount: 3, reason: null,
    });
    const { unmount } = open({ editing });
    expect(screen.queryByRole("checkbox", { name: /Notify/ })).not.toBeInTheDocument();
    unmount();

    mockMe = "admin";
    open({ editing, forName: "Rūta Jankauskienė" });
    const notify = screen.getByRole("checkbox", { name: "Notify Rūta Jankauskienė" });
    expect(notify).not.toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(editRequest).toHaveBeenCalledWith(expect.objectContaining({ notifyPerson: false })));
    fireEvent.click(notify);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(editRequest).toHaveBeenLastCalledWith(expect.objectContaining({ notifyPerson: true })));
    mockMe = "u1";
  });

  it("is titled Edit dates and saves with Save on one's own waiting request", () => {
    duration.mockReturnValue(
      partialMock({
        data: { amount: 3, countingMode: TimeOffPolicyCountingMode.WorkingDays, halfDayHolidays: [] },
        isError: false,
      }),
    );
    const editing = partialMock<TimeOffRequest>({
      id: "r1",
      assignmentId: "a1",
      balanceId: "b1",
      startDate: "2026-11-20",
      endDate: "2026-11-24",
      status: TimeOffRequestStatus.Pending,
      requestedAmount: 3,
      reason: null,
    });
    open({ editing });
    expect(screen.getByRole("heading", { name: "Edit dates" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Request/ })).not.toBeInTheDocument();
  });

  it.each([TimeOffRequestStatus.Pending, TimeOffRequestStatus.Approved])("gives an edited request its own days back first — %s", (status) => {
    const count = { amount: 2, countingMode: TimeOffPolicyCountingMode.WorkingDays, halfDayHolidays: [] };
    const editing = partialMock<TimeOffRequest>({
      id: "r1", version: 1, assignmentId: "a1", balanceId: "b1", policyId: "p1", status,
      startDate: "2026-11-23", endDate: "2026-11-24", requestedAmount: 2,
    });
    // 20 are left with the two days already taken: the same two days leave 20, by either way of counting.
    duration.mockReturnValue(partialMock({ data: count, isError: false }));
    const { unmount } = open({ editing });
    expect(screen.getByText("20")).toBeInTheDocument();
    unmount();

    duration.mockReturnValue(partialMock({
      data: { ...count, periods: [{ balanceId: "b1", periodStart: "2026-01-01", periodEnd: "2026-12-31", amount: 2, available: 20 }] },
      isError: false,
    }));
    open({ editing });
    expect(screen.getByText("20")).toBeInTheDocument();
  });

  it("drops a refusal once other days are picked — it was about the days it was sent with", async () => {
    duration.mockReturnValue(
      partialMock({
        data: { amount: 3, countingMode: TimeOffPolicyCountingMode.WorkingDays, halfDayHolidays: [] },
        isError: false,
      }),
    );
    createRequest.mockRejectedValueOnce(new Error("No balance covers these dates for this policy."));
    open();

    fireEvent.click(screen.getByRole("button", { name: "Request 3 days" }));
    expect(await screen.findByText("No balance covers these dates for this policy.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "pick 8 Dec" }));
    await waitFor(() =>
      expect(screen.queryByText("No balance covers these dates for this policy.")).not.toBeInTheDocument(),
    );
  });
});

describe("RequestTimeOffModal — Enter", () => {
  beforeEach(() => {
    createRequest.mockReset().mockResolvedValue({ data: {} });
    duration.mockReset().mockReturnValue(
      partialMock({
        data: { amount: 3, countingMode: TimeOffPolicyCountingMode.WorkingDays, halfDayHolidays: [] },
        isError: false,
      }),
    );
  });

  it("sends from the window as it opened, not for the key still held from opening it", async () => {
    open();
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveFocus();
    fireEvent.keyDown(dialog, { key: "Enter", repeat: true });
    expect(createRequest).not.toHaveBeenCalled();
    fireEvent.keyDown(dialog, { key: "Enter" });
    await waitFor(() => expect(createRequest).toHaveBeenCalledTimes(1));
  });

  it("sends from the note, where Shift+Enter is a new line", async () => {
    open();
    const note = screen.getByPlaceholderText("Anything your manager should know");
    fireEvent.keyDown(note, { key: "Enter", shiftKey: true });
    fireEvent.keyDown(note, { key: "Enter", isComposing: true });
    expect(createRequest).not.toHaveBeenCalled();
    fireEvent.keyDown(note, { key: "Enter" });
    await waitFor(() => expect(createRequest).toHaveBeenCalledTimes(1));
  });

  it("closes a filed request that came back with a warning instead of filing it twice", async () => {
    createRequest.mockResolvedValue({ data: { coverageWarningDays: ["2026-11-20"] } });
    const onCloseAction = jest.fn();
    open({ onCloseAction });
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Enter" });
    await screen.findByRole("button", { name: "Got it" });
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Enter" });
    expect(onCloseAction).toHaveBeenCalled();
    expect(createRequest).toHaveBeenCalledTimes(1);
  });
});

describe("RequestTimeOffModal — half days", () => {
  const withUnit = (minRequestUnit: TimeOffRequestUnit) =>
    new Map<string, TimeOffPolicy>([
      ["p1", partialMock<TimeOffPolicy>({ id: "p1", name: "Annual leave", unlimitedQuota: false, minRequestUnit })],
    ]);
  const counted = (amount: number) =>
    duration.mockReturnValue(
      partialMock({ data: { amount, countingMode: TimeOffPolicyCountingMode.WorkingDays, halfDayHolidays: [] }, isError: false }),
    );
  const lastPartsAsked = () => duration.mock.calls[duration.mock.calls.length - 1][3];

  beforeEach(() => {
    duration.mockReset();
    createRequest.mockReset();
    editRequest.mockReset();
  });

  it("names a half-day holiday only while the request still counts something — a second half on one counts nothing", () => {
    const withHoliday = (amount: number) =>
      duration.mockReturnValue(
        partialMock({
          data: { amount, countingMode: TimeOffPolicyCountingMode.WorkingDays, halfDayHolidays: ["2026-12-24"] },
          isError: false,
        }),
      );
    withHoliday(0.5);
    const { unmount } = open({ policyMap: withUnit(TimeOffRequestUnit.HalfDay), initialStartDate: "2026-12-24", initialEndDate: "2026-12-24" });
    expect(screen.getByText(/is a half-day holiday, so it counts as half a day/)).toBeInTheDocument();
    unmount();

    withHoliday(0);
    open({ policyMap: withUnit(TimeOffRequestUnit.HalfDay), initialStartDate: "2026-12-24", initialEndDate: "2026-12-24" });
    expect(screen.queryByText(/is a half-day holiday/)).not.toBeInTheDocument();
  });

  it("offers no halves on a policy that takes whole days, and asks the count without them", () => {
    counted(3);
    open({ policyMap: withUnit(TimeOffRequestUnit.FullDay) });
    expect(screen.queryByText("First day")).not.toBeInTheDocument();
    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
    expect(lastPartsAsked()).toEqual({ startPart: TimeOffDayPart.FullDay, endPart: TimeOffDayPart.FullDay });
  });

  it("for a range offers First day: Full day · Second half and Last day: Full day · First half", () => {
    counted(3);
    open({ policyMap: withUnit(TimeOffRequestUnit.HalfDay) });
    const [first, last] = screen.getAllByRole("radiogroup");
    expect(first).toHaveAccessibleName("First day");
    expect(Array.from(first.querySelectorAll("[role=radio]")).map((b) => b.textContent)).toEqual(["Full day", "Second half"]);
    expect(last).toHaveAccessibleName("Last day");
    expect(Array.from(last.querySelectorAll("[role=radio]")).map((b) => b.textContent)).toEqual(["Full day", "First half"]);
  });

  it("on a policy in hours one day is whole or from one hour to another, the end kept after the start", async () => {
    counted(4);
    createRequest.mockResolvedValue({ data: {} });
    const policy = partialMock<TimeOffPolicy>({
      id: "p1", name: "Appointments", unlimitedQuota: false, unit: TimeOffPolicyUnit.Hours, minRequestUnit: TimeOffRequestUnit.Hours,
    });
    open({ policyMap: new Map([["p1", policy]]), initialEndDate: "2026-11-20" });
    expect(screen.getAllByRole("radio").map((b) => b.textContent)).toEqual(["Full day", "Part of the day"]);

    fireEvent.click(screen.getByRole("radio", { name: "Part of the day" }));
    expect(lastPartsAsked()).toMatchObject({ startPart: TimeOffDayPart.Hours, endPart: TimeOffDayPart.Hours, fromHour: 9, toHour: 13 });
    expect(screen.getByRole("combobox", { name: "From" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Request 4 hours" }));
    await waitFor(() => expect(createRequest).toHaveBeenCalled());
    expect(createRequest.mock.calls[0][0]).toMatchObject({ startPart: TimeOffDayPart.Hours, fromHour: 9, toHour: 13 });
  });

  it("asks the count with the halves, follows the server's amount and sends what it shows", async () => {
    counted(2.5);
    createRequest.mockResolvedValue({ data: {} });
    open({ policyMap: withUnit(TimeOffRequestUnit.HalfDay) });

    fireEvent.click(screen.getByRole("radio", { name: "Second half" }));
    expect(lastPartsAsked()).toEqual({ startPart: TimeOffDayPart.SecondHalf, endPart: TimeOffDayPart.FullDay });

    fireEvent.click(screen.getByRole("button", { name: "Request 2.5 days" }));
    await waitFor(() => expect(createRequest).toHaveBeenCalled());
    expect(createRequest.mock.calls[0][0]).toMatchObject({
      startDate: "2026-11-20",
      endDate: "2026-11-24",
      startPart: TimeOffDayPart.SecondHalf,
      endPart: TimeOffDayPart.FullDay,
    });
  });

  it("treats HOURS as half days: one day offers Full day · First half · Second half", async () => {
    counted(0.5);
    createRequest.mockResolvedValue({ data: {} });
    open({ policyMap: withUnit(TimeOffRequestUnit.Hours), initialStartDate: "2026-11-20", initialEndDate: "2026-11-20" });

    const group = screen.getByRole("radiogroup", { name: "Part of the day" });
    expect(Array.from(group.querySelectorAll("[role=radio]")).map((b) => b.textContent)).toEqual(["Full day", "First half", "Second half"]);
    fireEvent.click(screen.getByRole("radio", { name: "First half" }));
    fireEvent.click(screen.getByRole("button", { name: "Request 0.5 days" }));
    await waitFor(() => expect(createRequest).toHaveBeenCalled());
    expect(createRequest.mock.calls[0][0]).toMatchObject({ startPart: TimeOffDayPart.FirstHalf, endPart: TimeOffDayPart.FirstHalf });
  });

  it("starts again from whole days when the picked days change shape", () => {
    counted(3);
    open({ policyMap: withUnit(TimeOffRequestUnit.HalfDay) });
    fireEvent.click(screen.getByRole("radio", { name: "Second half" }));

    // A new first click is one day — a range's second half does not become that day's second half.
    fireEvent.click(screen.getByRole("button", { name: "pick 8 Dec" }));
    expect(screen.getByRole("radio", { name: "Full day" })).toHaveAttribute("aria-checked", "true");
    expect(lastPartsAsked()).toEqual({ startPart: TimeOffDayPart.FullDay, endPart: TimeOffDayPart.FullDay });
  });

  it("an edit sends the halves it shows — leaving them out would make them whole", async () => {
    counted(2.5);
    editRequest.mockResolvedValue({});
    const editing = partialMock<TimeOffRequest>({
      id: "r1",
      assignmentId: "a1",
      balanceId: "b1",
      startDate: "2026-11-20",
      endDate: "2026-11-24",
      startPart: TimeOffDayPart.SecondHalf,
      endPart: TimeOffDayPart.FullDay,
      status: TimeOffRequestStatus.Pending,
      requestedAmount: 2.5,
      reason: null,
    });
    // The policy's rules were not sent (as today for a reader who does not manage policies): the request's own half
    // still shows, so it can be kept or made whole.
    open({ editing });
    expect(screen.getByRole("radio", { name: "Second half" })).toHaveAttribute("aria-checked", "true");

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(editRequest).toHaveBeenCalled());
    expect(editRequest.mock.calls[0][0]).toMatchObject({ startPart: TimeOffDayPart.SecondHalf, endPart: TimeOffDayPart.FullDay });
  });
});
