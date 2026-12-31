import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WorkingHoursPage } from "./WorkingHoursPage";

const week = { mondayHours: 8, tuesdayHours: 8, wednesdayHours: 8, thursdayHours: 8, fridayHours: 0, saturdayHours: 0, sundayHours: 0 };
const schedule = (id: string, effectiveFrom: string, upcoming: boolean) => ({ id, userId: "kate", effectiveFrom, upcoming, ...week });
const face = { preferredName: null, avatarUrl: null };

let mockRights: string[] = [];
let mockOn = true;
let mockSchedules: unknown[] = [];
const mockUpdate = jest.fn().mockResolvedValue({});
const mockSetLogs = jest.fn().mockResolvedValue(null);
const mockNotLogging = [{ id: "john", firstName: "John", lastName: "Davis", jobTitle: null, canTurnOn: true, preferredName: null, avatarUrl: null }];
const mockSettings = () => ({
  timezone: "Europe/Berlin", workingDays: ["MONDAY"], weekStartDay: "MONDAY", version: 4,
  attendanceEnabled: mockOn, dailyNormMinutes: 480, workdayStartMinutes: 540,
});

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }), usePathname: () => "/settings/time/attendance" }));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: (resource: string) => mockRights.includes(resource) }));
jest.mock("@/components/modules/settings/modules/general/companyProfile/hooks/useCompanySettings", () => ({
  useCompanySettings: () => ({ data: mockSettings() }),
  useUpdateCompanySettings: () => ({ mutateAsync: mockUpdate }),
}));
jest.mock("@/components/modules/attendance/hooks", () => ({
  attendanceQueryKeys: { notLogging: ["n"] },
  useAttendanceNotLogging: () => ({ data: mockNotLogging }),
  usePersonalSchedules: () => ({ data: mockSchedules }),
  useSetLogsHours: () => ({ mutateAsync: mockSetLogs }),
  useInvalidateAttendance: () => jest.fn(),
  usePayPeriod: () => ({ data: undefined }),
  useAddWorkSchedule: () => ({ mutateAsync: jest.fn() }),
  useChangeWorkSchedule: () => ({ mutateAsync: jest.fn() }),
  useCancelWorkSchedule: () => ({ mutateAsync: jest.fn() }),
}));

const show = () => render(<QueryClientProvider client={new QueryClient()}><WorkingHoursPage /></QueryClientProvider>);

beforeEach(() => {
  jest.clearAllMocks();
  mockRights = ["SETTINGS.GENERAL", "PEOPLE.PROFILE"];
  mockOn = true;
  mockSchedules = [
    { id: "kate", firstName: "Kate", lastName: "Miller", ...face, current: schedule("now", "2026-09-01", false), next: null, canEdit: true },
    { id: "tom", firstName: "Tom", lastName: "Clark", ...face, current: null, next: schedule("ahead", "2027-02-01", true), canEdit: true },
  ];
});

it("turns Attendance off only with Save, and sends nothing of the fields it hides", async () => {
  show();
  await userEvent.click(screen.getByRole("switch", { name: "People log the hours they work" }));
  expect(mockUpdate).not.toHaveBeenCalled();
  expect(screen.queryByText("Working day")).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(mockUpdate).toHaveBeenCalledTimes(1));
  const [body] = mockUpdate.mock.calls[0];
  expect(body).toMatchObject({ attendanceEnabled: false, version: 4 });
  expect(body).not.toHaveProperty("dailyNormMinutes");
});

it("saves the length of the day in minutes and refuses one that is no length", async () => {
  show();
  const length = screen.getByLabelText("Length");
  await userEvent.clear(length);
  await userEvent.type(length, "day");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(mockUpdate).not.toHaveBeenCalled();
  await userEvent.clear(length);
  await userEvent.type(length, "7:30");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(mockUpdate).toHaveBeenCalledWith(expect.objectContaining({ dailyNormMinutes: 450, workdayStartMinutes: 540 })));
});

it("offers to cancel only a schedule that has not started", () => {
  show();
  const rowOf = (name: string) => within(screen.getByText(name).closest("li")!);
  expect(rowOf("Kate Miller").getByText(/32 hours a week/)).toBeInTheDocument();
  expect(rowOf("Kate Miller").queryByRole("button", { name: "Cancel schedule" })).not.toBeInTheDocument();
  expect(rowOf("Tom Clark").getByRole("button", { name: "Cancel schedule" })).toBeInTheDocument();
});

it("lets a person log hours again with Save", async () => {
  show();
  await userEvent.click(screen.getByRole("button", { name: "Take John Davis off the list" }));
  expect(screen.queryByText("John Davis")).not.toBeInTheDocument();
  expect(mockSetLogs).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(mockSetLogs).toHaveBeenCalledWith({ userId: "john", logsHours: true }));
  expect(mockUpdate).not.toHaveBeenCalled();
});

it("reads as text without the right to change it", () => {
  mockRights = [];
  mockSchedules = mockSchedules.map((one) => ({ ...(one as object), canEdit: false }));
  show();
  expect(screen.getByText("Starts at 9:00, 8:00 long")).toBeInTheDocument();
  for (const role of ["switch", "textbox"]) expect(screen.queryByRole(role)).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Add a schedule" })).not.toBeInTheDocument();
});
