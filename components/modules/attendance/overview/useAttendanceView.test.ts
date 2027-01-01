import { renderHook } from "@testing-library/react";
import { groupOf, useAttendanceView, viewFromParams } from "./useAttendanceView";

const mockSetParams = jest.fn();
jest.mock("@/components/utils/useUrlState/useUrlState", () => ({
  useUrlState: () => ({ params: new URLSearchParams("view=v1&q=ka"), setParams: mockSetParams }),
}));

it("lets the saved view go once the search or the grouping changes by hand", () => {
  const { result } = renderHook(() => useAttendanceView());
  result.current.setQuery("kate");
  expect(mockSetParams).toHaveBeenLastCalledWith({ q: "kate", view: null });
  result.current.setGroup("TEAM");
  expect(mockSetParams).toHaveBeenLastCalledWith({ group: "team", view: null });
});

it("reads the grouping an old link or saved view holds, and writes it the same way", () => {
  expect(viewFromParams(new URLSearchParams("group=department")).group).toBe("DEPARTMENT");
  expect(viewFromParams(new URLSearchParams("group=office")).group).toBeNull();
  const { result } = renderHook(() => useAttendanceView());
  result.current.apply("v2", { group: groupOf("team") });
  expect(mockSetParams).toHaveBeenLastCalledWith(expect.objectContaining({ group: "team" }));
  result.current.apply("v3", { group: groupOf("none") });
  expect(mockSetParams).toHaveBeenLastCalledWith(expect.objectContaining({ group: null }));
});

it("opens the current period for a date that is no day", () => {
  expect(viewFromParams(new URLSearchParams("date=2026-12-07")).date).toBe("2026-12-07");
  expect(viewFromParams(new URLSearchParams("date=2026-13-45")).date).toBeNull();
});
