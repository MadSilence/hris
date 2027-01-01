import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { WorkSchedule } from "@/models/attendance";
import { AddWorkScheduleModal } from "./AddWorkScheduleModal";

const week = (hours: number) => ({
  id: "s", effectiveFrom: "2027-02-01", mondayHours: hours, tuesdayHours: 0, wednesdayHours: 0, thursdayHours: 0,
  fridayHours: 0, saturdayHours: 0, sundayHours: 0,
}) as unknown as WorkSchedule;

const submit = jest.fn().mockResolvedValue(null);
const open = (editing: WorkSchedule) =>
  render(<AddWorkScheduleModal isOpen current={null} editing={editing} company={null} onCloseAction={jest.fn()} onSubmitAction={submit} />);

beforeEach(() => submit.mockClear());

it("does not save a week without a working day", async () => {
  open(week(0));
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByText("Pick at least one working day")).toBeInTheDocument();
  expect(submit).not.toHaveBeenCalled();
});

it("saves a week with days off in it", async () => {
  open(week(7.5));
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(submit).toHaveBeenCalledWith(expect.objectContaining({ effectiveFrom: "2027-02-01", mondayHours: 7.5, tuesdayHours: 0 })));
});
