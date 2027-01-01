import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";

import { ForbiddenError } from "@/components/clients/exceptions";
import type { AttendanceEntry, AttendanceLog, AttendanceLogDay } from "@/models/attendance";
import { partialMock } from "@/test/types";
import { PersonAttendanceTab } from "./PersonAttendanceTab";

const day = (date: string, over: Partial<AttendanceLogDay> = {}): AttendanceLogDay => ({
  date, employed: true, workingDay: true, normMinutes: 480, expected: true, holiday: null, onLeave: false, missing: false,
  loggedMinutes: 0, overtimeMinutes: 0, entries: [], ...over,
});
const evening = partialMock<AttendanceEntry>({
  id: "e1", version: 4, userId: "kate", workDate: "2026-12-01", startTime: "18:00", endTime: "20:00", minutes: 120, description: "Release",
});
// The second day is half leave: half the usual norm.
const days = [
  day("2026-12-01", { loggedMinutes: 120, entries: [evening] }),
  day("2026-12-02", { normMinutes: 240 }),
  day("2026-12-03"),
];

let mockLog: { data?: AttendanceLog; error: unknown };
let mockSchedules: [] | undefined;
const mockMutation = { mutateAsync: jest.fn(), isPending: false };
jest.mock("@/components/modules/attendance/hooks", () => ({
  usePayPeriod: () => ({
    data: { from: "2026-12-01", to: "2026-12-03", previousFrom: "2026-11-01", nextFrom: "2027-01-01", today: "2026-12-03",
      workingDays: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"], dailyNormMinutes: 480 },
    error: null, refetch: jest.fn(),
  }),
  useAttendanceLog: () => ({ ...mockLog, isLoading: false, refetch: jest.fn() }),
  useAttendanceCapabilities: () => ({ data: { canLog: true, canViewSchedule: mockSchedules !== undefined, canEditSchedule: false } }),
  useLogAttendance: () => mockMutation,
  useAmendAttendance: () => mockMutation,
  useInvalidateAttendance: () => jest.fn(),
  useWorkSchedules: () => ({ data: mockSchedules }),
}));
jest.mock("@/components/modules/attendance/schedule", () => ({
  ChangeScheduleDialog: () => null, CancelScheduleModal: () => null, scheduleAfter: () => null, scheduleInForce: () => null,
}));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ user: { id: "kate" } }) }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("./LoggedDays", () => ({ LoggedDays: () => null }));

const square = (name: RegExp) => screen.getByRole("button", { name });
// jsdom has no PointerEvent, and the event made in its place carries no button.
const press = (name: RegExp, button = 0) => fireEvent(square(name), new MouseEvent("pointerdown", { bubbles: true, cancelable: true, button }));
const times = () => [screen.getByLabelText(/^From/), screen.getByLabelText(/^To/)].map((field) => (field as HTMLInputElement).value);

beforeEach(() => {
  mockLog = {
    data: partialMock<AttendanceLog>({
      userId: "kate", days, workdayStartMinutes: 540, person: partialMock<AttendanceLog["person"]>({ firstName: "Kate" }),
      totals: partialMock<AttendanceLog["totals"]>({ loggedMinutes: 120, expectedMinutes: 1200, missingDays: 0, overtimeMinutes: 0 }),
    }),
    error: null,
  };
});

describe("the times the Log hours form opens with", () => {
  it("are the pressed day's own norm", () => {
    render(<PersonAttendanceTab userId="kate" />);
    press(/2 Dec/);
    expect(times()).toEqual(["9:00", "13:00"]);
  });

  it("are not the ones left from an edit that was canceled", () => {
    render(<PersonAttendanceTab userId="kate" />);
    press(/1 Dec/);
    fireEvent.pointerUp(window);
    fireEvent.click(screen.getByText("Release"));
    expect(times()).toEqual(["18:00", "20:00"]);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    press(/3 Dec/);
    expect(times()).toEqual(["9:00", "17:00"]);
    expect(screen.queryByDisplayValue("Release")).not.toBeInTheDocument();
  });
});

describe("time typed and not saved", () => {
  const next = () => fireEvent.click(screen.getByRole("button", { name: "Next period" }));
  const question = () => screen.queryByRole("alertdialog");
  const typeUntil = (value: string) => {
    fireEvent.change(screen.getByLabelText(/^To/), { target: { value } });
    fireEvent.blur(screen.getByLabelText(/^To/));
  };

  it("asks before another period or another day, and not for a form nobody touched", () => {
    render(<PersonAttendanceTab userId="kate" />);
    press(/3 Dec/);
    fireEvent.pointerUp(window);
    next();
    expect(question()).not.toBeInTheDocument();

    press(/1 Dec/);
    fireEvent.pointerUp(window);
    fireEvent.click(screen.getByText("Release"));
    typeUntil("21:00");
    press(/3 Dec/);
    expect(question()).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Don’t save" }));
    expect(question()).not.toBeInTheDocument();
    expect(times()).toEqual(["9:00", "17:00"]);
  });

  it("saves from the question with the version the span was read with", async () => {
    mockMutation.mutateAsync.mockResolvedValue({});
    render(<PersonAttendanceTab userId="kate" />);
    press(/1 Dec/);
    fireEvent.pointerUp(window);
    fireEvent.click(screen.getByText("Release"));
    typeUntil("21:00");
    next();
    fireEvent.click(within(question()!).getByRole("button", { name: "Save" }));
    await waitFor(() => expect(question()).not.toBeInTheDocument());
    expect(mockMutation.mutateAsync).toHaveBeenCalledWith({
      userId: "kate", entryId: "e1", body: { startTime: "18:00", endTime: "21:00", description: "Release", version: 4 },
    });
    expect(screen.getByText("Logged this period")).toBeInTheDocument();
  });
});

it("opens the form the address asks for once, and says so", () => {
  const opened = jest.fn();
  render(<PersonAttendanceTab userId="kate" initialDay="2026-12-02" openLog onLogOpened={opened} />);
  expect(times()).toEqual(["9:00", "13:00"]);
  expect(opened).toHaveBeenCalledTimes(1);
});

describe("a day of the strip", () => {
  const summary = () => screen.queryByText("Logged this period");

  it("answers the keyboard: a logged day opens, an empty one is picked and dropped", () => {
    render(<PersonAttendanceTab userId="kate" />);
    fireEvent.click(square(/1 Dec/), { detail: 0 });
    expect(screen.getByText("Release")).toBeInTheDocument();
    fireEvent.click(square(/3 Dec/), { detail: 0 });
    expect(square(/3 Dec/)).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(square(/3 Dec/), { detail: 0 });
    expect(summary()).toBeInTheDocument();
  });

  it("is picked once by a press and the click that follows it", () => {
    render(<PersonAttendanceTab userId="kate" />);
    press(/3 Dec/);
    fireEvent.pointerUp(window);
    fireEvent.click(square(/3 Dec/), { detail: 1 });
    expect(square(/3 Dec/)).toHaveAttribute("aria-pressed", "true");
  });

  it("ignores the other mouse buttons, and a press the browser cancels", () => {
    render(<PersonAttendanceTab userId="kate" />);
    press(/3 Dec/, 2);
    expect(summary()).toBeInTheDocument();
    press(/1 Dec/);
    fireEvent(window, new Event("pointercancel"));
    fireEvent.pointerUp(window);
    expect(summary()).toBeInTheDocument();
  });
});

describe("the schedule in the summary", () => {
  afterEach(() => { mockSchedules = undefined; });
  const everyMondayOff = () => {
    mockLog.data!.days = [
      day("2026-12-07", { holiday: "Founders Day", normMinutes: 0 } as Partial<AttendanceLogDay>),
      ...["08", "09", "10", "11"].map((d) => day(`2026-12-${d}`)),
    ];
  };

  it("is the company's whole week for a person with none of their own, whatever days the period has off", () => {
    everyMondayOff();
    mockSchedules = [];
    render(<PersonAttendanceTab userId="kate" />);
    expect(screen.getByText("Mon–Fri · 8:00 a day")).toBeInTheDocument();
  });

  it("is read from the days for a reader who may not see schedules", () => {
    everyMondayOff();
    render(<PersonAttendanceTab userId="kate" />);
    expect(screen.getByText("Tue–Fri · 8:00 a day")).toBeInTheDocument();
  });
});

describe("a read that failed", () => {
  it("keeps the hours already read, but not past a refusal", () => {
    mockLog.error = new Error("Offline");
    const { rerender } = render(<PersonAttendanceTab userId="kate" />);
    expect(screen.getByText("Logged this period")).toBeInTheDocument();
    mockLog = { ...mockLog, error: new ForbiddenError("no") };
    rerender(<PersonAttendanceTab userId="kate" />);
    expect(screen.queryByText("Logged this period")).not.toBeInTheDocument();
    mockLog = { error: new Error("Offline") };
    rerender(<PersonAttendanceTab userId="kate" />);
    expect(screen.getByRole("alert")).toHaveTextContent("We couldn’t load this");
  });
});
