import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { partialMock } from "@/test/types";
import type { EmployeeTimeOffBalance, TimeOffPolicy, TimeOffRequest } from "@/models/timeOff";
import { TimeOffPolicyCountingMode } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffDayPart, TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";
import { TimeOffRequestUnit } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";
import { useTimeOffRequestDuration } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useTimeOffRequestDuration";
import { RequestTimeOffModal } from "./RequestTimeOffModal";

jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useTimeOffRequestDuration", () => ({
  useTimeOffRequestDuration: jest.fn(),
}));
const createRequest = jest.fn();
const editRequest = jest.fn();
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useCreateTimeOffRequest", () => ({
  useCreateTimeOffRequest: () => ({ isPending: false, mutateAsync: createRequest }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useEditTimeOffRequest", () => ({
  useEditTimeOffRequest: () => ({ isPending: false, mutateAsync: editRequest }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useTimeOffApproverPreview", () => ({
  useTimeOffApproverPreview: () => ({ data: undefined }),
}));
jest.mock("@/components/modules/calendar/hooks/useUserPublicHolidays", () => ({
  useUserPublicHolidays: () => ({ data: [] }),
}));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({
  useCompanyData: () => ({ company: undefined }),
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

  it("shows the count as loading until the server answers — no calendar-day estimate (W9)", () => {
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

  it("shows one balance row per period when the request reaches into the next one (B6)", () => {
    duration.mockReturnValue(
      partialMock({
        data: {
          amount: 5,
          countingMode: TimeOffPolicyCountingMode.WorkingDays,
          halfDayHolidays: [],
          periods: [
            { periodStart: "2026-01-01", periodEnd: "2026-12-31", amount: 3, available: 2 },
            { periodStart: "2027-01-01", periodEnd: "2027-12-31", amount: 2, available: 25 },
          ],
        },
        isError: false,
      }),
    );
    open({ initialStartDate: "2026-12-29", initialEndDate: "2027-01-04" });

    const rows = document.querySelectorAll(".rounded-tint");
    expect(rows).toHaveLength(2);
    // The old period is short on its own — what the new one holds does not make up for it.
    expect(rows[0]).toHaveAttribute("data-short", "true");
    expect(rows[0]).toHaveTextContent("This period, until 31 Dec 2026");
    expect(rows[0]).toHaveTextContent("-1");
    expect(rows[1]).not.toHaveAttribute("data-short");
    expect(rows[1]).toHaveTextContent("Next period, from 1 Jan 2027");
    expect(rows[1]).toHaveTextContent("23");
    expect(screen.getByRole("button", { name: "Request 5 days" })).toBeInTheDocument();
  });

  it("says the count failed rather than shimmering for ever", () => {
    duration.mockReturnValue(partialMock({ data: undefined, isError: true }));
    open();
    expect(document.querySelector('[data-slot="skeleton"]')).toBeNull();
    expect(screen.getByText("We couldn’t count the days")).toBeInTheDocument();
  });

  it("is titled Edit dates and saves with Save on one's own waiting request (W13)", () => {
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

describe("RequestTimeOffModal — half days (TIME_OFF.md § Half days 9)", () => {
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

  it("names a half-day holiday only while the request still counts something — an afternoon on one counts nothing", () => {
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

  it("for a range offers First day: Full day · From afternoon and Last day: Full day · Morning only", () => {
    counted(3);
    open({ policyMap: withUnit(TimeOffRequestUnit.HalfDay) });
    const [first, last] = screen.getAllByRole("radiogroup");
    expect(first).toHaveAccessibleName("First day");
    expect(Array.from(first.querySelectorAll("[role=radio]")).map((b) => b.textContent)).toEqual(["Full day", "From afternoon"]);
    expect(last).toHaveAccessibleName("Last day");
    expect(Array.from(last.querySelectorAll("[role=radio]")).map((b) => b.textContent)).toEqual(["Full day", "Morning only"]);
  });

  it("asks the count with the halves, follows the server's amount and sends what it shows", async () => {
    counted(2.5);
    createRequest.mockResolvedValue({ data: {} });
    open({ policyMap: withUnit(TimeOffRequestUnit.HalfDay) });

    fireEvent.click(screen.getByRole("radio", { name: "From afternoon" }));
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

  it("treats HOURS as half days (H4): one day offers Full day · Morning · Afternoon", async () => {
    counted(0.5);
    createRequest.mockResolvedValue({ data: {} });
    open({ policyMap: withUnit(TimeOffRequestUnit.Hours), initialStartDate: "2026-11-20", initialEndDate: "2026-11-20" });

    const group = screen.getByRole("radiogroup", { name: "Part of the day" });
    expect(Array.from(group.querySelectorAll("[role=radio]")).map((b) => b.textContent)).toEqual(["Full day", "Morning", "Afternoon"]);
    fireEvent.click(screen.getByRole("radio", { name: "Morning" }));
    fireEvent.click(screen.getByRole("button", { name: "Request 0.5 days" }));
    await waitFor(() => expect(createRequest).toHaveBeenCalled());
    expect(createRequest.mock.calls[0][0]).toMatchObject({ startPart: TimeOffDayPart.FirstHalf, endPart: TimeOffDayPart.FirstHalf });
  });

  it("starts again from whole days when the picked days change shape", () => {
    counted(3);
    open({ policyMap: withUnit(TimeOffRequestUnit.HalfDay) });
    fireEvent.click(screen.getByRole("radio", { name: "From afternoon" }));

    // A new first click is one day — a range's "From afternoon" does not become that day's afternoon.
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
    expect(screen.getByRole("radio", { name: "From afternoon" })).toHaveAttribute("aria-checked", "true");

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(editRequest).toHaveBeenCalled());
    expect(editRequest.mock.calls[0][0]).toMatchObject({ startPart: TimeOffDayPart.SecondHalf, endPart: TimeOffDayPart.FullDay });
  });
});
