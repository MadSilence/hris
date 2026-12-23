import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WorkSchedulePanel } from "./WorkSchedulePanel";

const week = { mondayHours: 8, tuesdayHours: 8, wednesdayHours: 8, thursdayHours: 8, fridayHours: 8, saturdayHours: 0, sundayHours: 0 };
const mockSchedules = [
  { id: "ahead", userId: "u", effectiveFrom: "2027-02-01", upcoming: true, ...week },
  { id: "now", userId: "u", effectiveFrom: "2026-01-01", upcoming: false, ...week },
];
jest.mock("@/components/modules/attendance/hooks", () => ({
  AttendanceActionError: class extends Error {},
  useWorkSchedules: () => ({ data: mockSchedules, isLoading: false, error: null }),
  useAddWorkSchedule: () => ({ mutateAsync: jest.fn() }),
  useChangeWorkSchedule: () => ({ mutateAsync: jest.fn() }),
  useCancelWorkSchedule: () => ({ mutateAsync: jest.fn() }),
}));
jest.mock("./AddWorkScheduleModal", () => ({ AddWorkScheduleModal: () => null }));
jest.mock("./CancelScheduleModal", () => ({ CancelScheduleModal: () => null }));

const rowOf = (date: string) => within(screen.getByText(date).closest("tr")!);

it("offers to change and cancel only the schedule that has not started", async () => {
  render(<WorkSchedulePanel userId="u" canEdit />);
  expect(rowOf("1 Jan 2026").getByText("In force")).toBeInTheDocument();
  expect(rowOf("1 Jan 2026").queryByRole("button")).toBeNull();
  await userEvent.click(rowOf("1 Feb 2027").getByRole("button"));
  expect(screen.getAllByRole("menuitem")).toHaveLength(2);
});

it("offers nothing to whoever only reads", () => {
  render(<WorkSchedulePanel userId="u" canEdit={false} />);
  expect(screen.queryByRole("button")).toBeNull();
});
