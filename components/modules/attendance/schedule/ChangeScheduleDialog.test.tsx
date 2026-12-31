import { render, screen } from "@testing-library/react";
import { ChangeScheduleDialog } from "./ChangeScheduleDialog";
import type { CompanyWeek } from "./scheduleForm";

const idle = { mutateAsync: jest.fn(), isPending: false };
jest.mock("@/components/modules/attendance/hooks", () => ({
  useAddWorkSchedule: () => idle, useChangeWorkSchedule: () => idle, useSetLogsHours: () => idle,
}));
jest.mock("@/components/ui/DatePicker", () => ({ DatePicker: ({ id, value }: { id: string; value: string }) => <input id={id} value={value} readOnly /> }));

const company = (over: Partial<CompanyWeek> = {}): CompanyWeek => ({
  today: "2026-12-27", workingDays: ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY"], dailyNormMinutes: 450, closedUntil: null, ...over,
});
const open = (over?: Partial<CompanyWeek>) =>
  render(<ChangeScheduleDialog userId="u" firstName="Kate" current={null} currentLine={null} company={company(over)} open onOpenChange={jest.fn()} />);

it("starts a first schedule from the company's own week, from tomorrow by its day", () => {
  open();
  const picked = screen.getAllByRole("button", { pressed: true }).map((day) => day.textContent);
  expect(picked).toEqual(["Mon", "Tue", "Wed", "Sun"]);
  expect(screen.getByLabelText("Hours a day")).toHaveValue("7:30");
  expect(screen.getByLabelText("From")).toHaveValue("2026-12-28");
  expect(screen.queryByText(/are closed/)).not.toBeInTheDocument();
});

it("warns about a date inside a closed pay period", () => {
  open({ closedUntil: "2026-12-31" });
  expect(screen.getByText(/are closed. What was paid in them stays as it is/)).toBeInTheDocument();
});
