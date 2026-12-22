import * as React from "react";
import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAttendanceViewMutations } from "@/components/modules/attendance/hooks/useAttendanceEntries";
import { attendanceQueryKeys } from "@/components/modules/attendance/hooks/attendanceQueryKeys";
import { CALENDAR_VIEWS_QK, useCalendarViewMutations } from "@/components/modules/calendar/hooks/useCalendarViews/useCalendarViews";
import { PEOPLE_VIEWS_QK, usePeopleViewMutations } from "@/components/modules/organization/components/PeopleViews/hooks/usePeopleViews";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";

jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("@/components/modules/attendance/actions", () => ({}));
jest.mock("@/components/modules/calendar/actions/calendarViewActions", () => ({}));
jest.mock("@/components/modules/organization/components/PeopleViews/actions/peopleViewActions", () => ({}));

const hold = jest.mocked(holdWithUndo);

it.each([
  ["PEOPLE_VIEW_DELETE", usePeopleViewMutations, PEOPLE_VIEWS_QK],
  ["CALENDAR_VIEW_DELETE", useCalendarViewMutations, CALENDAR_VIEWS_QK],
  ["ATTENDANCE_VIEW_DELETE", useAttendanceViewMutations, attendanceQueryKeys.views],
])("holds %s for the view, with Undo, and re-reads the row", async (kind, useMutations, queryKey) => {
  hold.mockReset().mockResolvedValue(true);
  const client = new QueryClient();
  const invalidate = jest.spyOn(client, "invalidateQueries");
  const { result } = renderHook(() => useMutations().remove, {
    wrapper: ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
  });

  await act(async () => { expect(await result.current.hold({ id: "v1", name: "Design" })).toBe(true); });

  expect(hold).toHaveBeenCalledWith(expect.objectContaining({ kind, targetId: "v1", message: "Design deleted" }));
  hold.mock.calls[0][0].invalidate();
  expect(invalidate).toHaveBeenCalledWith({ queryKey });
});
