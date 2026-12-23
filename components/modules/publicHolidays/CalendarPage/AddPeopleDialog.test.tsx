import { act, fireEvent, render, screen } from "@testing-library/react";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { Segment } from "@/models/segment/Segment";
import { AddPeopleDialog } from "./AddPeopleDialog";
import { aCalendar } from "./fixtures";

const asked: Segment[] = [];
jest.mock("@/components/modules/publicHolidays/data", () => ({ useInvalidateHolidays: () => jest.fn() }));
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("@/components/audience/FilterPopover", () => ({ FilterPopover: () => null }));
jest.mock("@/components/modules/organization/hooks/useUserFields/useUserFields", () => ({ useUserFields: () => ({ data: [], isLoading: false }) }));
jest.mock("@/components/audience/hooks/useSegmentResolve", () => ({
  useSegmentResolve: (segment: Segment) => (asked.push(segment), {
    items: [
      { id: "a", firstName: "Felix", lastName: "Becker", email: null, extras: { calendar: [{ id: "lt", name: "Lithuania" }] } },
      { id: "b", firstName: "Jack", lastName: "Smith", email: null, extras: null },
    ],
    total: 2, hasNextPage: false, isLoading: false, error: null, isFetchingNextPage: false,
  }),
}));

const hold = holdWithUndo as jest.MockedFunction<typeof holdWithUndo>;

it("lists nobody who has the calendar already, and adds everyone picked in one held change", async () => {
  hold.mockResolvedValue(true);
  const onClose = jest.fn();
  render(<AddPeopleDialog calendar={aCalendar()} onClose={onClose} />);

  expect(asked[0].filters).toEqual([
    { field: "sys:calendar", op: "neq", value: "cal", includeEmpty: true },
  ]);
  expect(screen.getByText("Has Lithuania")).toBeInTheDocument();
  expect(screen.getByText("No public holidays")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Add people" })).toBeDisabled();

  screen.getAllByRole("checkbox").forEach((box) => fireEvent.click(box));
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Add 2 people" })));
  expect(hold.mock.calls[0][0]).toMatchObject({
    kind: "HOLIDAY_CALENDAR_PICK",
    payload: { personIds: ["a", "b"], choice: { kind: "CALENDAR", calendarId: "cal" } },
  });
  expect(onClose).toHaveBeenCalled();
});
