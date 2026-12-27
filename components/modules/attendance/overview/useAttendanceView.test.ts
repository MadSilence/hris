import { renderHook } from "@testing-library/react";
import { useAttendanceView } from "./useAttendanceView";

const mockSetParams = jest.fn();
jest.mock("@/components/utils/useUrlState/useUrlState", () => ({
  useUrlState: () => ({ params: new URLSearchParams("view=v1&q=ka"), setParams: mockSetParams }),
}));

it("lets the saved view go once the search or the grouping changes by hand", () => {
  const { result } = renderHook(() => useAttendanceView());
  result.current.setQuery("kate");
  expect(mockSetParams).toHaveBeenLastCalledWith({ q: "kate", view: null });
  result.current.setGroup("team");
  expect(mockSetParams).toHaveBeenLastCalledWith({ group: "team", view: null });
});
